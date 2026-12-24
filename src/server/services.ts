/* eslint-disable @typescript-eslint/no-explicit-any */
import { ID } from "node-appwrite";
import { after } from "next/server";
import { tables, tablesDB, DB_ID, storage, AVATARS_BUCKET, AVATAR_BASE, PROJECT_ID, ATTACHMENTS_BUCKET } from "./appwrite";
import { HttpError } from "./auth";
import {
  findVote, getPost, getSecret, getComment, getReport, getPollCounts,
  findMembership, findFollow, getCommunityBySlug, getUserById, getUserByUsername, getAttachment,
  getCommunityById, listCommunityMembers, listUsers,
} from "./repos";
import { aliasFor } from "./aliases";
import { getSealedPostAuthor, resolvePostAuthorId, resolveCommentAuthorId, getAppConfig, appendStrike } from "./sealed";
import { sniffMime } from "./sniff";
import { pushForNotification } from "./push";
import { findMentions } from "@/lib/mentions";
import { ATTACHMENT_CONFIG } from "@/lib/attachment-config";
import { checkRateLimit } from "./ratelimit";
import type { Users, Communities } from "./generated/appwrite/types";

/**
 * Community moderation rights: platform admins/founder anywhere; the
 * community creator and members with role "admin" inside their community.
 */
export async function canModerateCommunity(user: Users, community: Communities | null | undefined): Promise<boolean> {
  if (user.role === "admin" || user.is_founder) return true;
  if (!community) return false;
  if (community.created_by && community.created_by === user.$id) return true;
  const membership = await findMembership(user.$id, community.$id).catch(() => null);
  return membership?.role === "admin";
}

export function isPlatformAdmin(user: Users | null | undefined): boolean {
  return !!user && (user.role === "admin" || !!user.is_founder);
}

async function adjustColumn(tableId: string, rowId: string, column: string, delta: number) {
  if (delta === 0) return;
  const params = { databaseId: DB_ID, tableId, rowId, column, value: Math.abs(delta) };
  if (delta > 0) await tablesDB.incrementRowColumn(params);
  else await tablesDB.decrementRowColumn(params);
}
async function adjustScore(targetType: string, targetId: string, delta: number) {
  try {
    if (targetType === "comment") await adjustColumn("comments", targetId, "score", delta);
    else await adjustColumn("posts", targetId, "upvotes", delta); // legacy "secret" targets migrated to posts
  } catch { /* drift is repaired by reconcile script */ }
}

/** Per-account rate limits from app_config (keyed on account id only — never IP for content actions). */
export async function assertAccountRateLimit(user: Users, kind: "posts" | "comments" | "votes" | "reports"): Promise<void> {
  const cfg = await getAppConfig<any>("rate_limits");
  const ageMs = Date.now() - new Date(user.$createdAt).getTime();
  const isNew = ageMs < Number(cfg?.new_account_hours ?? 48) * 3600000;
  const bucket = isNew ? cfg?.new : cfg?.established;
  const max = Number(bucket?.[kind] ?? 0);
  if (!max) return;
  const allowed = await checkRateLimit(`acct:${kind}:${user.$id}`, max, 3600);
  if (!allowed) throw new HttpError(429, "You're doing that a bit fast. Give it a minute and try again.");
}

type NotifyType = "reply" | "mention" | "collab_request" | "milestone" | "secret_reply" | "follow" | "community_post" | "secret_post" | "admin_removed";

export async function notify(
  recipientId: string, actorId: string,
  type: NotifyType,
  targetType: string, targetId: string, preview: string,
) {
  if (!recipientId) return;
  try {
    await tables.notifications.create({
      recipient_id: recipientId, actor_id: actorId, type: type as never,
      target_type: targetType, target_id: targetId, preview: preview.slice(0, 500), is_read: false,
    } as never);
  } catch { /* notifications are best-effort */ }
  // Push runs after the response (no added latency) and no-ops without Firebase config.
  try {
    after(() => pushForNotification(recipientId, type, targetType, targetId, preview));
  } catch {
    void pushForNotification(recipientId, type, targetType, targetId, preview);
  }
}
export async function adjustCount(tableId: string, rowId: string, column: string, delta: number) {
  try {
    await adjustColumn(tableId, rowId, column, delta);
  } catch { /* ignore */ }
}

/**
 * Cast/change/remove a poll vote for any voter key: a signed-in account id or
 * a signed-out guest token ("guest:<random>"). Votes are the analytics record
 * (poll_option + timestamp, server-side only); only counts + the caller's own
 * choice ever leave the server.
 */
export async function castPollVote(
  voterId: string, targetId: string, pollOption: number | null,
): Promise<{ score: number; vote: number | null; pollOption: number | null; pollCounts: number[] }> {
  const post = await getPost(targetId);
  if (!post || post.is_removed) throw new HttpError(404, "That post doesn't exist.");
  if (post.type !== "poll") throw new HttpError(400, "That post is not a poll.");
  const options = post.poll_options ?? [];
  if (pollOption === null || !Number.isInteger(pollOption) || pollOption < 0 || pollOption >= options.length) {
    throw new HttpError(400, "Pick one of the poll options.");
  }
  const existing = (await findVote(voterId, "post", targetId)) ?? null;
  let myOption: number | null = pollOption;
  if (!existing) {
    await tables.votes.create({
      voter_id: voterId, target_id: targetId, target_type: "post" as never, value: 1, poll_option: pollOption,
    } as never);
  } else if ((existing as any).poll_option === pollOption) {
    await tables.votes.delete(existing.$id);
    myOption = null;
  } else {
    await tables.votes.update(existing.$id, { poll_option: pollOption, value: 1 } as never);
  }
  return { score: post.upvotes ?? 0, vote: myOption === null ? null : 1, pollOption: myOption, pollCounts: await getPollCounts(targetId) };
}

/** Remove a guest-token poll vote (e.g. once the same browser votes signed-in). */
export async function retireGuestPollVote(guestVoterId: string, targetId: string): Promise<void> {
  const existing = (await findVote(guestVoterId, "post", targetId).catch(() => null)) ?? null;
  if (existing) await tables.votes.delete(existing.$id).catch(() => undefined);
}

export async function castVote(
  user: Users, targetType: "post" | "secret" | "comment", targetId: string,
  rawValue: 1 | -1, allowDownvote = false, pollOption?: number | null,
): Promise<{ score: number; vote: number | null; pollOption?: number | null; pollCounts?: number[] }> {
  await assertAccountRateLimit(user, "votes");
  const tt = (targetType === "secret" ? "post" : targetType) as "post" | "comment";

  // Poll voting: one vote per voter (account id or guest token), changeable;
  // counts only ever leave the server.
  if (pollOption !== undefined && tt === "post") {
    return castPollVote(user.$id, targetId, pollOption);
  }

  // Upvote-only: any incoming value (legacy -1 included) behaves as an upvote.
  void rawValue;
  void allowDownvote;
  const value = 1 as const;
  const existing = (await findVote(user.$id, tt, targetId)) ?? (tt === "post" ? await findVote(user.$id, "secret", targetId).catch(() => null) : null);
  let delta = 0;
  let vote: number | null = null;
  // Weight: humans and manual personas 1; bot accounts 10 (score = sum of weights).
  const weight = user.is_bot ? 10 : 1;

  if (!existing) {
    await tables.votes.create({
      voter_id: user.$id, target_id: targetId, target_type: tt as never, value, weight,
    } as never);
    delta = value * weight;
    vote = value;
  } else if (existing.value === value) {
    await tables.votes.delete(existing.$id);
    delta = -value * weight;
    vote = null;
  } else {
    await tables.votes.update(existing.$id, { value } as never);
    delta = (value - (existing.value ?? 0)) * weight;
    vote = value;
  }
  // Read the pre-vote score first so the response is exact (no read-after-write lag dependence).
  const before = tt === "post" ? await getPost(targetId) : await getComment(targetId);
  const beforeScore = tt === "comment" ? ((before as { score?: number } | null)?.score ?? 0) : ((before as { upvotes?: number } | null)?.upvotes ?? 0);
  await adjustScore(tt, targetId, delta);
  const recipientId = (before as { author_id?: string } | null)?.author_id;
  if (recipientId && recipientId !== user.$id && delta !== 0) {
    await adjustUserCounter(recipientId, "upvotes_received", delta);
  }
  return { score: beforeScore + delta, vote };
}

export async function toggleCommunityMembership(user: Users, communityId: string, notifyNewPosts = false): Promise<{ joined: boolean; notifyNewPosts: boolean }> {
  const existing = await findMembership(user.$id, communityId);
  if (existing) {
    await tables.communityMembers.delete(existing.$id);
    await adjustCount("communities", communityId, "member_count", -1);
    return { joined: false, notifyNewPosts: false };
  }
  await tables.communityMembers.create({ user_id: user.$id, community_id: communityId, notify_new_posts: notifyNewPosts } as never);
  await adjustCount("communities", communityId, "member_count", 1);
  return { joined: true, notifyNewPosts };
}

export async function setCommunityPostNotify(user: Users, communityId: string, enabled: boolean): Promise<void> {
  const existing = await findMembership(user.$id, communityId);
  if (!existing) throw new HttpError(400, "Join the community first.");
  await tables.communityMembers.update(existing.$id, { notify_new_posts: enabled } as never);
}

export async function toggleFollow(user: Users, followeeId: string): Promise<boolean> {
  if (user.$id === followeeId) throw new HttpError(400, "You can't follow yourself.");
  const existing = await findFollow(user.$id, followeeId);
  if (existing) {
    await tables.follows.delete(existing.$id);
    await adjustCount("users", followeeId, "follower_count", -1);
    return false;
  }
  await tables.follows.create({ follower_id: user.$id, followee_id: followeeId } as never);
  await adjustCount("users", followeeId, "follower_count", 1);
  await notify(followeeId, user.$id, "follow", "user", user.$id, `@${user.username} followed you`);
  return true;
}

export async function createCommentRecord(
  user: Users, targetType: "post" | "secret", targetId: string, body: string, parentId = "",
  opts: { postAsMe?: boolean; confirmOpReveal?: boolean } = {},
) {
  await assertAccountRateLimit(user, "comments");
  const post = await getPost(targetId);
  if (!post || post.is_removed) throw new HttpError(404, "That post doesn't exist.");

  // Anonymous by default. Named only when the user explicitly posts as themself.
  const anonymous = !opts.postAsMe;
  const sealedOp = post.is_anonymous ? await getSealedPostAuthor(post.$id).catch(() => null) : null;
  const viewerIsOp = !!sealedOp && sealedOp.author_id === user.$id;
  if (!anonymous && viewerIsOp && !opts.confirmOpReveal) {
    throw new HttpError(400, "This will reveal you as the author of this post. Please confirm.");
  }

  // Duplicate guard: the same comment text on the same post within 2 minutes is a double submit.
  const normBody = body.replace(/\s+/g, " ").trim().toLowerCase();
  if (normBody.length > 15) {
    const recentComments = await tables.comments.list({
      queries: (q: any) => [q.equal("target_id", targetId), q.orderDesc("$createdAt"), q.limit(30)],
    }).catch(() => ({ rows: [] as any[] }));
    const twoMinAgo = Date.now() - 2 * 60 * 1000;
    const dup = (recentComments.rows as any[]).find(
      (c) => !c.is_removed && String(c.body ?? "").replace(/\s+/g, " ").trim().toLowerCase() === normBody && new Date(c.$createdAt).getTime() >= twoMinAgo,
    );
    if (dup) throw new HttpError(409, "You just posted that exact comment.");
  }

  const alias = anonymous ? await aliasFor(post.$id, user.$id) : "";
  const { drawTargetLikes } = await import("./likes");
  const comment = await tables.comments.create({
    target_id: targetId,
    target_type: "post" as never,
    ...(anonymous ? { is_anonymous: true, alias_name: alias } : { author_id: user.$id, is_anonymous: false, alias_name: "" }),
    body,
    parent_id: parentId,
    score: 0,
    target_likes: drawTargetLikes("comment"),
  } as never);
  if (anonymous) {
    await tables.sealedCommentAuthors.create({
      comment_id: comment.$id, author_id: user.$id, alias_name: alias, thread_post_id: post.$id,
    } as never).catch(() => undefined);
  }
  await adjustCount("posts", targetId, "comment_count", 1);
  await adjustUserCounter(user.$id, "comments_count", 1);

  // Notifications: anonymous replies never carry an actor id — preview uses the alias only.
  const notified = new Set<string>();
  const send = async (recipientId: string, type: Parameters<typeof notify>[2]) => {
    if (!recipientId || recipientId === user.$id || notified.has(recipientId)) return;
    notified.add(recipientId);
    const preview = anonymous ? `Anonymous ${alias} replied: ${body}` : body;
    await notify(recipientId, anonymous ? "" : user.$id, type, "comment", comment.$id, preview);
  };
  if (parentId) {
    const parent = await getComment(parentId);
    await send(await resolveCommentAuthorId(parent), anonymous && targetType === "secret" ? "secret_reply" : "reply");
  }
  await send(await resolvePostAuthorId(post), anonymous && targetType === "secret" ? "secret_reply" : "reply");
  for (const name of findMentions(body)) {
    const mentioned = await getUserByUsername(name).catch(() => null);
    if (mentioned) await send(mentioned.$id, "mention");
  }
  return comment;
}

/** Notify every @mentioned user in the given texts (skipping self and excluded usernames). */
export async function notifyMentions(
  actor: Users,
  texts: string[],
  targetType: "post" | "secret" | "comment",
  targetId: string,
  preview: string,
  opts?: { excludeUsernames?: Set<string>; onlyUsernames?: string[]; anonymous?: boolean },
) {
  const names = [...new Set(texts.flatMap((t) => findMentions(t)))].filter(
    (n) => n !== actor.username.toLowerCase() && !opts?.excludeUsernames?.has(n) && (!opts?.onlyUsernames || opts.onlyUsernames.includes(n)),
  );
  for (const name of names) {
    const mentioned = await getUserByUsername(name).catch(() => null);
    if (!mentioned || mentioned.$id === actor.$id) continue;
    const anonymous = opts?.anonymous ?? targetType === "secret";
    await notify(mentioned.$id, anonymous ? "" : actor.$id, "mention", targetType, targetId, preview);
  }
}

/** Notify community members who opted in to new-post alerts (deduped: 1/user/community/hour). */
export async function notifyCommunityPost(actor: Users, postId: string, communityId: string, title: string, anonymous = false) {
  if (!communityId) return;
  try {
    const [community, members] = await Promise.all([
      getCommunityById(communityId),
      listCommunityMembers(communityId, 500),
    ]);
    if (!community) return;
    const label = `c/${community.slug}: ${title}`;
    await Promise.all(members.rows.map(async (m) => {
      if (m.user_id === actor.$id) return;
      if (!m.notify_new_posts) return;
      const member = await getUserById(m.user_id).catch(() => null);
      if (!member || member.notify_community_posts === false) return;
      const allowed = await checkRateLimit(`notif:community_post:${m.user_id}:${communityId}`, 1, 3600);
      if (!allowed) return;
      await notify(m.user_id, anonymous ? "" : actor.$id, "community_post", "post", postId, label);
    }));
  } catch {
    /* best-effort */
  }
}

/** Notify users who opted in to anonymous-post alerts (deduped: 1/user/hour). Actor is never attached. */
export async function notifyAnonPost(actor: Users, postId: string, preview: string) {
  try {
    let offset = 0;
    while (true) {
      const page = await listUsers(100, offset);
      await Promise.all(page.rows.map(async (u) => {
        if (u.$id === actor.$id) return;
        if (u.notify_secrets === false) return;
        const allowed = await checkRateLimit(`notif:secret_post:${u.$id}`, 1, 3600);
        if (!allowed) return;
        await notify(u.$id, "", "secret_post", "post", postId, preview.slice(0, 180));
      }));
      offset += page.rows.length;
      if (page.rows.length < 100 || offset >= 1000) break; // safety cap
    }
  } catch {
    /* best-effort */
  }
}
/** @deprecated legacy name kept for any remaining callers; secrets are anonymous posts now. */
export const notifySecretPosted = notifyAnonPost;

export async function sendCollabRequest(user: Users, postId: string) {
  const post = await getPost(postId);
  if (!post || post.is_removed) throw new HttpError(404, "That post doesn't exist.");
  const authorId = await resolvePostAuthorId(post);
  if (authorId === user.$id) throw new HttpError(400, "That's your own post.");
  await notify(authorId, user.$id, "collab_request", "post", post.$id, post.title);
}

export async function uploadAttachment(user: Users, file: File, opts: { secret: boolean }) {
  const raw = Buffer.from(await file.arrayBuffer());
  if (raw.length === 0) throw new HttpError(400, "That file is empty.");
  if (raw.length > ATTACHMENT_CONFIG.maxBytesPerFile) throw new HttpError(400, "Files must be 10 MB or smaller.");
  const mime = sniffMime(raw);
  if (!mime) throw new HttpError(400, "Unsupported file type.");
  const isImage = (ATTACHMENT_CONFIG.imageMimeTypes as readonly string[]).includes(mime);
  const isFile = (ATTACHMENT_CONFIG.fileMimeTypes as readonly string[]).includes(mime);
  if (!isImage && !isFile) throw new HttpError(400, "Unsupported file type.");
  if (opts.secret && !isImage) throw new HttpError(400, "Secrets accept images only.");

  let data: Buffer = raw;
  let outMime = mime;
  if (isImage) {
    // Re-encode EVERY image: strips EXIF/location metadata before storage
    // (mandatory for anonymous posts; harmless and consistent elsewhere).
    const sharp = (await import("sharp")).default;
    data = await sharp(raw).rotate().jpeg({ quality: 82 }).toBuffer();
    outMime = "image/jpeg";
  }
  // Never store the original filename (device/photo names can identify the
  // poster) — every upload gets a generated name under its storage id.
  const storageId = ID.unique();
  const ext = outMime === "application/pdf" ? ".pdf" : outMime.includes("zip") ? ".zip" : "";
  const outName = isImage ? `photo-${storageId}.jpg` : `file-${storageId}${ext}`;
  const created = await storage.createFile({
    bucketId: ATTACHMENTS_BUCKET,
    fileId: storageId,
    file: new File([new Uint8Array(data)], outName, { type: outMime }),
  });
  const row = await tables.attachments.create({
    file_id: created.$id, target_id: "", target_type: null, name: outName,
    mime: outMime, size: data.length, kind: isImage ? ("image" as never) : ("file" as never),
    uploader_id: user.$id,
  } as never);
  return row;
}

/**
 * Fetches + validates attachment rows WITHOUT mutating them, so callers can
 * fail BEFORE creating the post (a failed link after insert left an orphan
 * post behind and blocked the retry as an exact duplicate). Any signed-in
 * poster may attach any existing upload — ownership is not checked here.
 */
export async function fetchAttachments(ids: string[], opts: { secret?: boolean } = {}) {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length > ATTACHMENT_CONFIG.maxFilesPerPost) throw new HttpError(400, `Up to ${ATTACHMENT_CONFIG.maxFilesPerPost} attachments per post.`);
  const rows = await Promise.all(unique.map((id) => getAttachment(id)));
  if (rows.some((r) => !r)) throw new HttpError(400, "That attachment no longer exists. Please re-attach it.");
  if (opts.secret && rows.some((r) => r!.kind !== "image")) throw new HttpError(400, "Anonymous posts accept images only.");
  return rows as NonNullable<(typeof rows)[number]>[];
}

/**
 * Links attachment rows to a post. Upload ownership and prior use don't
 * block anyone: an unlinked row is pointed at the post, and a row already
 * linked elsewhere is CLONED (new row, same file) so the original post
 * keeps its attachment. All fetches/writes run in parallel.
 */
export async function linkAttachments(user: Users, targetType: "post" | "secret", targetId: string, ids: string[], prefetched?: Awaited<ReturnType<typeof fetchAttachments>>) {
  const secret = targetType === "secret";
  const rows = prefetched ?? (await fetchAttachments(ids, { secret }));
  if (rows.length === 0) return;
  const tt = "post" as const; // secrets migrated into posts
  await Promise.all(rows.map(async (row) => {
    if (row.target_id === targetId) return;
    if (!row.target_id) {
      await tables.attachments.update(row.$id, { target_id: targetId, target_type: tt as never } as never);
    } else {
      // Already in use on another post: clone the row onto the same file.
      await tables.attachments.create({
        file_id: row.file_id, target_id: targetId, target_type: tt as never, name: row.name,
        mime: row.mime, size: row.size, kind: row.kind as never, uploader_id: user.$id,
      } as never);
    }
  }));
  // Mirror the file IDs onto the post row itself (fast reads, spec requirement).
  const fileIds = [...new Set(rows.map((r) => r.file_id))];
  await tables.posts.update(targetId, { attachment_ids: fileIds } as never);
}

export async function deleteUnlinkedAttachment(user: Users, id: string) {
  const row = await getAttachment(id);
  if (!row || row.uploader_id !== user.$id) throw new HttpError(404, "Attachment not found.");
  if (row.target_id) throw new HttpError(400, "That attachment is already posted.");
  await tables.attachments.delete(row.$id);
  await storage.deleteFile({ bucketId: ATTACHMENTS_BUCKET, fileId: row.file_id }).catch(() => undefined);
}

export async function resolveCommunityId(slug: string): Promise<string> {
  const clean = slug.trim().replace(/^c\//, "").toLowerCase();
  if (!clean) return "";
  const community = await getCommunityBySlug(clean);
  if (!community) throw new HttpError(400, "That community doesn't exist.");
  return community.$id;
}

/** Server-internal author resolution (named column or sealed link). Never render the result for anonymous targets. */
export async function resolveTargetAuthorId(targetType: string, targetId: string): Promise<string> {
  if (targetType === "comment") return resolveCommentAuthorId(await getComment(targetId));
  const post = await getPost(targetId);
  if (post) return resolvePostAuthorId(post);
  const secret = await getSecret(targetId).catch(() => null);
  return secret?.author_id ?? "";
}

export async function setTargetRemoved(targetType: string, targetId: string, removed: boolean): Promise<void> {
  if (targetType === "comment") {
    await tables.comments.update(targetId, { is_removed: removed } as never).catch(() => undefined);
    return;
  }
  const post = await getPost(targetId);
  if (post) {
    await tables.posts.update(post.$id, { is_removed: removed } as never).catch(() => undefined);
    if (removed && post.type === "project" && post.status === "shipped" && post.author_id) {
      await adjustUserCounter(post.author_id, "shipped_count", -1).catch(() => undefined);
    }
    if (!removed && post.type === "project" && post.status === "shipped" && post.author_id) {
      await adjustUserCounter(post.author_id, "shipped_count", 1).catch(() => undefined);
    }
    return;
  }
  await tables.secrets.update(targetId, { is_removed: removed } as never).catch(() => undefined);
}

/** Auto-hide after N distinct reporters (2 for image posts), thresholds from app_config. */
export async function maybeAutoHideTarget(targetType: string, targetId: string): Promise<boolean> {
  const res = await tables.reports.list({
    queries: (q: any) => [q.equal("target_type", targetType), q.equal("target_id", targetId), q.limit(500)],
  }).catch(() => null);
  const reporters = new Set(((res as any)?.rows ?? []).map((r: any) => String(r.reporter_id)));
  const cfg = await getAppConfig<any>("moderation");
  let threshold = Number(cfg?.auto_hide_reports ?? 3);
  if (targetType === "post") {
    const post = await getPost(targetId);
    if ((post?.attachment_ids?.length ?? 0) > 0) threshold = Number(cfg?.auto_hide_image_reports ?? 2);
    if (post?.is_removed) return false;
  }
  if (reporters.size >= threshold) {
    await setTargetRemoved(targetType, targetId, true);
    return true;
  }
  return false;
}

/** Queue-level action on a target (all its pending reports resolved together). Author is never returned to UI. */
export async function moderateTarget(
  admin: Users, targetType: "post" | "secret" | "comment", targetId: string,
  action: "restore" | "remove" | "remove_strike" | "dismiss", note: string,
) {
  const authorId = await resolveTargetAuthorId(targetType, targetId);
  if (action === "restore") {
    await setTargetRemoved(targetType, targetId, false);
  } else if (action === "dismiss") {
    // Content untouched; reports closed as dismissed below.
  } else {
    await setTargetRemoved(targetType, targetId, true);
    if (action === "remove_strike") {
      if (authorId) {
        await appendStrike(authorId);
        await notify(authorId, admin.$id, "admin_removed", targetType, targetId, `Your post was removed and a strike was applied${note.trim() ? `: ${note.trim()}` : "."}`);
      }
    }
  }
  const pending = await tables.reports.list({
    queries: (q: any) => [q.equal("target_type", targetType), q.equal("target_id", targetId), q.equal("status", "pending"), q.limit(500)],
  }).catch(() => ({ rows: [] as any[] }));
  for (const r of (pending.rows as any[])) {
    await tables.reports.update(r.$id, { status: (action === "dismiss" ? "dismissed" : "resolved") as never, action, moderator_note: note.trim(), reviewed_by: admin.$id } as never).catch(() => undefined);
  }
}

export async function moderateReport(admin: Users, reportId: string, action: "dismiss" | "remove" | "ban" | "restore" | "remove_strike", note: string) {
  if ((action === "remove" || action === "ban" || action === "remove_strike") && !note.trim()) {
    throw new HttpError(400, "A note is required for remove and ban.");
  }
  const report = await getReport(reportId);
  if (!report) throw new HttpError(404, "Report not found.");
  if (report.status !== "pending") throw new HttpError(409, "Already reviewed.");

  const authorId = await resolveTargetAuthorId(report.target_type, report.target_id);

  if (action === "restore") {
    await setTargetRemoved(report.target_type, report.target_id, false);
  } else if (action === "remove" || action === "remove_strike") {
    await setTargetRemoved(report.target_type, report.target_id, true);
    if (action === "remove_strike" && authorId) await appendStrike(authorId);
  }

  if (action === "ban") {
    if (!authorId) throw new HttpError(404, "Author not found.");
    await setTargetRemoved(report.target_type, report.target_id, true);
    await tables.bans.create({
      user_id: authorId, reason: note.trim(), banned_by: admin.$id, is_active: true,
    } as never);
  }

  const status = action === "dismiss" ? "dismissed" : "resolved";
  await tables.reports.update(report.$id, {
    status: status as never, action, moderator_note: note.trim(), reviewed_by: admin.$id,
  } as never);
  return { authorId };
}

/** Admin direct delete (from post/comment menus) with a mandatory reason; the author is notified with that reason. */
export async function adminDeleteContent(
  admin: Users,
  targetType: "post" | "secret" | "comment",
  targetId: string,
  reason: string,
): Promise<{ authorId: string }> {
  const cleanReason = reason.trim();
  if (!cleanReason) throw new HttpError(400, "A reason is required so the author knows why.");
  let authorId = "";
  if (targetType === "post" || targetType === "secret") {
    const post = await getPost(targetId);
    if (!post || post.is_removed) throw new HttpError(404, "That post doesn't exist.");
    authorId = await resolvePostAuthorId(post);
    await tables.posts.update(post.$id, { is_removed: true } as never);
    if (post.type === "project" && post.status === "shipped" && post.author_id) await adjustUserCounter(post.author_id, "shipped_count", -1);
  } else {
    const comment = await getComment(targetId);
    if (!comment || comment.is_removed) throw new HttpError(404, "That comment doesn't exist.");
    authorId = await resolveCommentAuthorId(comment);
    await tables.comments.update(comment.$id, { is_removed: true } as never);
    // Keep the parent post's comment count honest (legacy secret targets are posts now).
    const parent = await getPost(comment.target_id);
    if (parent) {
      const next = Math.max(0, (parent.comment_count ?? 1) - 1);
      await tables.posts.update(parent.$id, { comment_count: next } as never).catch(() => undefined);
    }
  }
  if (authorId && authorId !== admin.$id) {
    await notify(authorId, admin.$id, "admin_removed", targetType === "secret" ? "post" : targetType, targetId, `Removed by moderation: ${cleanReason}`);
  }
  return { authorId };
}

export async function uploadAvatar(user: Users, file: File): Promise<string> {
  const sniffed = sniffMime(Buffer.from(await file.slice(0, 16).arrayBuffer()));
  const allowed = ["image/png", "image/jpeg", "image/webp"];
  if (!sniffed || !allowed.includes(sniffed)) throw new HttpError(400, "Use a PNG, JPG, or WebP image.");
  if (file.size > 2 * 1024 * 1024) throw new HttpError(400, "Image must be under 2 MB.");
  const prevFileId = user.avatar_file_id ?? "";
  const created = await storage.createFile({
    bucketId: AVATARS_BUCKET,
    fileId: ID.unique(),
    file: new File([await file.arrayBuffer()], file.name || "avatar", { type: file.type }),
  });
  const url = `${AVATAR_BASE}/${created.$id}/view?project=${PROJECT_ID}`;
  await tables.users.update(user.$id, { avatar_url: url, avatar_file_id: created.$id } as never);
  if (prevFileId && prevFileId !== created.$id) {
    await storage.deleteFile({ bucketId: AVATARS_BUCKET, fileId: prevFileId }).catch(() => undefined);
  }
  return url;
}

export async function removeAvatar(user: Users): Promise<void> {
  const prevFileId = user.avatar_file_id ?? "";
  await tables.users.update(user.$id, { avatar_url: "", avatar_file_id: "" } as never);
  if (prevFileId) await storage.deleteFile({ bucketId: AVATARS_BUCKET, fileId: prevFileId }).catch(() => undefined);
}

export async function uploadBanner(user: Users, file: File): Promise<string> {
  const sniffed = sniffMime(Buffer.from(await file.slice(0, 16).arrayBuffer()));
  const allowed = ["image/png", "image/jpeg", "image/webp"];
  if (!sniffed || !allowed.includes(sniffed)) throw new HttpError(400, "Use a PNG, JPG, or WebP image.");
  if (file.size > 2 * 1024 * 1024) throw new HttpError(400, "Image must be under 2 MB.");
  const prevFileId = user.banner_file_id ?? "";
  const created = await storage.createFile({
    bucketId: AVATARS_BUCKET,
    fileId: ID.unique(),
    file: new File([await file.arrayBuffer()], file.name || "banner", { type: file.type }),
  });
  const url = `${AVATAR_BASE}/${created.$id}/view?project=${PROJECT_ID}`;
  await tables.users.update(user.$id, { banner_url: url, banner_file_id: created.$id } as never);
  if (prevFileId && prevFileId !== created.$id) {
    await storage.deleteFile({ bucketId: AVATARS_BUCKET, fileId: prevFileId }).catch(() => undefined);
  }
  return url;
}

export async function removeBanner(user: Users): Promise<void> {
  const prevFileId = user.banner_file_id ?? "";
  await tables.users.update(user.$id, { banner_url: "", banner_file_id: "" } as never);
  if (prevFileId) await storage.deleteFile({ bucketId: AVATARS_BUCKET, fileId: prevFileId }).catch(() => undefined);
}

/** Count a profile view once per viewer per day (unique index). Self-views never count. */
export async function countProfileView(profileUserId: string, viewerKey: string): Promise<boolean> {
  if (!viewerKey || viewerKey === profileUserId) return false;
  const day = new Date().toISOString().slice(0, 10);
  try {
    await tables.profileViews.create({ profile_user_id: profileUserId, viewer_id: viewerKey, day } as never);
    return true;
  } catch {
    return false; // already counted today (unique violation) or storage error
  }
}

/** Bump a post's repo-click counter (shown in the owner's Insights). */
export async function incrementRepoClick(postId: string) {
  await adjustCount("posts", postId, "repo_clicks", 1);
}

/** Upsert a device token for native push. A token belongs to exactly one account. */
export async function registerPushDevice(user: Users, token: string, platform: "android" | "ios") {
  const clean = token.trim().slice(0, 512);
  if (!clean) return;
  const existing = await tables.pushDevices.list({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    queries: (q: any) => [q.equal("token", clean), q.limit(1)],
  });
  const row = existing.rows[0];
  const data = { user_id: user.$id, platform: platform as never, token: clean, enabled: true, last_seen_at: new Date().toISOString() };
  if (row) await tables.pushDevices.update(row.$id, data as never);
  else await tables.pushDevices.create(data as never);
}

/** Remove a device token (logout, or the user disabled notifications). */
export async function revokePushDevice(user: Users, token: string) {
  const clean = token.trim();
  if (!clean) return;
  const existing = await tables.pushDevices.list({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    queries: (q: any) => [q.equal("token", clean), q.equal("user_id", user.$id), q.limit(1)],
  });
  if (existing.rows[0]) await tables.pushDevices.delete(existing.rows[0].$id);
}

export async function toggleSave(user: Users, targetType: "post" | "secret" | "comment", targetId: string): Promise<boolean> {
  const { findSave } = await import("./repos");
  const existing = await findSave(user.$id, targetType, targetId);
  if (existing) {
    await tables.saves.delete(existing.$id);
    return false;
  }
  await tables.saves.create({ user_id: user.$id, target_type: targetType as never, target_id: targetId } as never);
  return true;
}

export async function adjustUserCounter(userId: string, column: "shipped_count" | "comments_count" | "upvotes_received", delta: number) {
  if (!userId || delta === 0) return;
  await adjustCount("users", userId, column, delta);
}

export async function hideItemDb(user: Users, targetType: "post" | "secret" | "comment", targetId: string) {
  const { findHidden } = await import("./repos");
  const existing = await findHidden(user.$id, targetType, targetId);
  if (!existing) {
    await tables.hiddenItems.create({ user_id: user.$id, target_type: targetType as never, target_id: targetId } as never);
  }
}
export async function unhideItemDb(user: Users, targetType: "post" | "secret" | "comment", targetId: string) {
  const { findHidden } = await import("./repos");
  const existing = await findHidden(user.$id, targetType, targetId);
  if (existing) await tables.hiddenItems.delete(existing.$id);
}

/**
 * Count a post view exactly once per viewer: the deduped insert into
 * post_views (unique post_id+viewer_id) gates the daily rollup increment.
 * Author self-views never count.
 */
export async function countPostView(postId: string, viewerKey: string, authorId: string): Promise<boolean> {
  if (!viewerKey) return false;
  const post = await getPost(postId).catch(() => null);
  if (post?.is_anonymous) {
    // Anonymous content: daily aggregate only — no per-viewer identity row is ever stored.
    const sealed = await getSealedPostAuthor(postId).catch(() => null);
    if (sealed && sealed.author_id === viewerKey) return false; // OP self-view never counts
  } else {
    const effectiveAuthor = post?.author_id ?? authorId;
    if (viewerKey === effectiveAuthor) return false;
    try {
      await tables.postViews.create({ post_id: postId, viewer_id: viewerKey } as never);
    } catch {
      return false; // already counted (unique violation) or storage error
    }
  }
  const day = new Date().toISOString().slice(0, 10);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const existing = await tables.postViewsDaily.list({ queries: (q: any) => [q.equal("post_id", postId), q.equal("day", day), q.limit(1)] });
  const row = existing.rows[0];
  if (!row) {
    try {
      await tables.postViewsDaily.create({ post_id: postId, day, count: 1 } as never);
    } catch {
      // raced create: fall through to increment by refetching
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const again = await tables.postViewsDaily.list({ queries: (q: any) => [q.equal("post_id", postId), q.equal("day", day), q.limit(1)] });
      if (again.rows[0]) await adjustCount("post_views_daily", again.rows[0].$id, "count", 1);
    }
  } else {
    await adjustCount("post_views_daily", row.$id, "count", 1);
  }
  return true;
}

export async function bumpPostCount(userId: string) {
  await adjustCount("users", userId, "post_count", 1);
}
export { getUserById };
