import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveUser, errorResponse, HttpError } from "@/server/auth";
import { getPost, getCommunityBySlug } from "@/server/repos";
import { tables } from "@/server/appwrite";
import { adjustUserCounter, notifyMentions } from "@/server/services";
import { isPostAuthor } from "@/server/sealed";
import { findMentions } from "@/lib/mentions";

const patchSchema = z.object({
  title: z.string().trim().max(256).default(""),
  body: z.string().trim().max(10000).default(""),
  community_slug: z.string().trim().max(64).default(""),
  tech_stack: z.array(z.string().trim().min(1).max(64)).max(12).default([]),
  repo_url: z.string().trim().max(512).default(""),
  live_url: z.string().trim().max(512).default(""),
  link_url: z.string().trim().max(512).default(""),
  looking_for: z.string().trim().max(256).default(""),
  collab_intent: z.enum(["none", "seeking_teammates", "seeking_team"]).default("none"),
  compensation: z.enum(["learning", "paid"]).default("learning"),
  is_open_to_collab: z.boolean().default(false),
  status: z.enum(["shipped", "in_progress", "abandoned"]).nullable().default(null),
});

async function loadOwnedPost(reqUserId: string, isAdmin: boolean, id: string) {
  const post = await getPost(id);
  if (!post || post.is_removed) throw new HttpError(404, "That post doesn't exist.");
  // Anonymous posts have no author_id on the row — ownership lives in the sealed link.
  if (!isAdmin && !(await isPostAuthor(reqUserId, post))) throw new HttpError(403, "That's not your post.");
  return post;
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireActiveUser();
    const { id } = await params;
    const post = await loadOwnedPost(user.$id, user.role === "admin", id);
    await tables.posts.update(post.$id, { is_removed: true } as never);
    if (post.type === "project" && post.status === "shipped" && post.author_id) await adjustUserCounter(post.author_id, "shipped_count", -1);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireActiveUser();
    const { id } = await params;
    const post = await loadOwnedPost(user.$id, false, id);
    const body = patchSchema.parse(await req.json());
    if (post.type === "project" && !body.repo_url.trim()) throw new HttpError(400, "Repo URL is required for a project.");
    if (post.type === "project" && !body.title.trim()) throw new HttpError(400, "A project needs a title.");
    let communityId = post.community_id ?? "";
    const slug = body.community_slug.trim().replace(/^c\//, "").toLowerCase();
    if (slug) {
      const community = await getCommunityBySlug(slug);
      if (!community) throw new HttpError(400, "That community doesn't exist.");
      communityId = community.$id;
    } else {
      communityId = "";
    }
    await tables.posts.update(post.$id, {
      edited_at: new Date().toISOString(),
      // shipped_count adjusted below from old vs new status
      title: body.title,
      body: body.body,
      community_id: communityId,
      tech_stack: body.tech_stack,
      repo_url: post.type === "project" ? body.repo_url : post.repo_url,
      live_url: post.type === "project" ? body.live_url : post.live_url,
      link_url: body.link_url,
      looking_for: body.looking_for,
      collab_intent: body.collab_intent as never,
      compensation: post.type === "project" ? (body.compensation as never) : (post.compensation ?? ("learning" as never)),
      is_open_to_collab: body.is_open_to_collab || body.collab_intent === "seeking_teammates",
      status: post.type === "project" ? (body.status as never) : (null as never),
    } as never);
    if (post.type === "project") {
      const wasShipped = post.status === "shipped" ? 1 : 0;
      const isShipped = body.status === "shipped" ? 1 : 0;
      if (isShipped !== wasShipped && post.author_id) await adjustUserCounter(post.author_id, "shipped_count", isShipped - wasShipped);
    }
    const oldMentions = new Set(findMentions(`${post.title} ${post.body ?? ""}`));
    const addedMentions = findMentions(`${body.title} ${body.body}`).filter((n) => !oldMentions.has(n));
    if (addedMentions.length > 0) {
      await notifyMentions(user, [body.title, body.body], "post", post.$id, body.body || body.title, { onlyUsernames: addedMentions, anonymous: !!post.is_anonymous });
    }
    return NextResponse.json({ ok: true, id: post.$id });
  } catch (e) {
    return errorResponse(e);
  }
}
