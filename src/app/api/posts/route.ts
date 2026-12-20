/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { postSchema } from "@/lib/validation";
import { requireActiveUser, errorResponse, HttpError } from "@/server/auth";
import { tables } from "@/server/appwrite";
import { after } from "next/server";
import { resolveCommunityId, bumpPostCount, linkAttachments, fetchAttachments, adjustUserCounter, notifyMentions, notifyCommunityPost, notifyAnonPost, assertAccountRateLimit } from "@/server/services";
import { aliasFor } from "@/server/aliases";
import { selfHarmSupportFor } from "@/server/sealed";
import { resolveActor, logImpersonation } from "@/server/actAs";
import { drawTargetLikes } from "@/server/likes";

export async function POST(req: Request) {
  try {
    const sessionUser = await requireActiveUser();
    const raw = (await req.json()) as Record<string, unknown>;
    const body = postSchema.parse(raw);
    // Admin switcher: optional actor_id override (validated; bots may never post).
    const { actor: user, isOverride } = await resolveActor(sessionUser, typeof raw.actor_id === "string" ? raw.actor_id : null, "post");
    if (isOverride) await logImpersonation(sessionUser.$id, user.$id, "post.create", "", body.title || body.body.slice(0, 60));
    await assertAccountRateLimit(user, "posts");

    const rawType = body.type === "discussion" ? "post" : body.type;
    const isProject = rawType === "project";
    // Anonymous by default; projects are always named.
    const isAnonymous = isProject ? false : body.is_anonymous !== false;

    if (isProject && !body.repo_url.trim()) {
      throw new HttpError(400, "Repo URL is required for a project.");
    }
    if (rawType === "project" || rawType === "poll") {
      if (!body.title.trim()) throw new HttpError(400, rawType === "poll" ? "A poll needs a question." : "A project needs a title.");
    }
    if ((rawType === "post" || rawType === "question") && !body.title.trim() && !body.body.trim()) {
      throw new HttpError(400, "Write something first.");
    }
    if (rawType === "poll") {
      const opts = body.poll_options.map((o) => o.trim()).filter(Boolean);
      if (opts.length < 2 || opts.length > 4) throw new HttpError(400, "A poll needs 2 to 4 options.");
      if (new Set(opts.map((o) => o.toLowerCase())).size !== opts.length) throw new HttpError(400, "Poll options must be different.");
      body.poll_options = opts;
    }
    if (body.type === "project" && body.repo_url && !/^https?:\/\//i.test(body.repo_url)) {
      throw new HttpError(400, "Repo URL must start with http:// or https://");
    }
    if (body.live_url && !/^https?:\/\//i.test(body.live_url)) {
      throw new HttpError(400, "Live URL must start with http:// or https://");
    }
    if (body.link_url && !/^https?:\/\//i.test(body.link_url)) {
      throw new HttpError(400, "Link URL must start with http:// or https://");
    }
    // Duplicate guard: reject the exact same content posted twice in 48h
    // (double submits, copy-paste reposts). Compared in memory over recent rows.
    const norm = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();
    const key = `${norm(body.title)}|${norm(body.body)}|${(body.poll_options ?? []).map(norm).join(",")}`;
    if (norm(body.title).length + norm(body.body).length >= 20) {
      const since = new Date(Date.now() - 48 * 3600 * 1000).toISOString();
      const recent = await tables.posts.list({
        queries: (q: any) => [q.equal("is_removed", false), q.greaterThanEqual("$createdAt", since), q.orderDesc("$createdAt"), q.limit(100)],
      }).catch(() => ({ rows: [] as any[] }));
      const duplicate = (recent.rows as any[]).find((p) => `${norm(p.title ?? "")}|${norm(p.body ?? "")}|${(p.poll_options ?? []).map(norm).join(",")}` === key);
      if (duplicate) throw new HttpError(409, "This exact post already exists in the feed.");
    }

    // Validate attachments BEFORE creating the post, and start the self-harm
    // check now so it runs alongside the queries below (fails + the whole
    // response stay fast; no orphan post can be left behind).
    const attachmentRows = await fetchAttachments(body.attachment_ids, { secret: isAnonymous });
    const supportPromise = selfHarmSupportFor(`${body.title}\n${body.body}`).catch(() => null);

    const communityId = await resolveCommunityId(body.community_slug);
    const post = await tables.posts.create({
      ...(isAnonymous ? {} : { author_id: user.$id }),
      community_id: communityId || undefined,
      type: rawType as never,
      is_anonymous: isAnonymous,
      poll_options: rawType === "poll" ? body.poll_options : [],
      title: body.title,
      body: body.body,
      tech_stack: body.tech_stack,
      repo_url: body.repo_url,
      live_url: body.live_url,
      link_url: body.link_url,
      looking_for: body.looking_for,
      collab_intent: body.collab_intent as never,
      compensation: body.compensation as never,
      is_open_to_collab: body.is_open_to_collab || body.collab_intent === "seeking_teammates",
      upvotes: 0,
      target_likes: drawTargetLikes("post"),
      comment_count: 0,
      status: rawType === "project" ? (body.status as never) : (null as never),
      is_removed: false,
    } as never);

    let alias = "";
    if (isAnonymous) {
      alias = await aliasFor(post.$id, user.$id);
      await tables.sealedPostAuthors.create({
        post_id: post.$id, author_id: user.$id, alias_name: alias,
      } as never).catch(() => undefined);
    }

    try {
      await linkAttachments(user, "post", post.$id, body.attachment_ids, attachmentRows);
    } catch (e) {
      // Never leave a half-created post behind — it would block the retry
      // as an exact duplicate.
      await tables.posts.delete(post.$id).catch(() => undefined);
      throw e;
    }
    // Counters + mention notifications are off the response path.
    after(async () => {
      if (!isAnonymous) await bumpPostCount(user.$id).catch(() => undefined);
      if (rawType === "project" && body.status === "shipped") await adjustUserCounter(user.$id, "shipped_count", 1).catch(() => undefined);
      await notifyMentions(user, [body.title, body.body], "post", post.$id, body.body || body.title, { anonymous: isAnonymous }).catch(() => undefined);
    });
    if (communityId) {
      after(() => notifyCommunityPost(user, post.$id, communityId, body.title || body.body.slice(0, 80), isAnonymous));
    }
    if (isAnonymous) {
      const preview = `Anonymous ${alias} posted: ${(body.title || body.body).slice(0, 120)}`;
      after(() => notifyAnonPost(user, post.$id, preview));
    }

    // Self-harm keyword support hook: supportive copy back to the author only + flagged for review (author never exposed).
    const support = await supportPromise;
    if (support) {
      after(() => tables.reports.create({
        reporter_id: user.$id, target_id: post.$id, target_type: "post" as never,
        reason: "Other", note: "self-harm-review", status: "pending" as never, action: "", moderator_note: "", reviewed_by: "",
      } as never).catch(() => undefined));
    }

    return NextResponse.json({ id: post.$id, ...(support ? { support } : {}) });
  } catch (e) {
    const err = e as { type?: string; code?: number; message?: string; stack?: string };
    console.error("[posts-create-debug]", err.type ?? "", err.code ?? "", String(err.message ?? e).slice(0, 300), err.stack ? String(err.stack).split("\n").slice(1, 4).join(" | ") : "");
    return errorResponse(e);
  }
}
