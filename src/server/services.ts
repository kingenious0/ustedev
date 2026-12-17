import { ID } from "node-appwrite";
import { after } from "next/server";
import { tables, tablesDB, DB_ID, storage, AVATARS_BUCKET, AVATAR_BASE, PROJECT_ID, ATTACHMENTS_BUCKET } from "./appwrite";
import { HttpError } from "./auth";
import {
  findVote, getPost, getSecret, getComment, getReport,
  findMembership, findFollow, getCommunityBySlug, getUserById, getUserByUsername, getAttachment,
  getCommunityById, listCommunityMembers, listUsers,
} from "./repos";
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
    else await adjustColumn(targetType === "post" ? "posts" : "secrets", targetId, "upvotes", delta);
  } catch { /* drift is repaired by reconcile script */ }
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

export async function castVote(
  user: Users, targetType: "post" | "secret" | "comment", targetId: string,
  rawValue: 1 | -1, allowDownvote = true,
): Promise<{ score: number; vote: number | null }> {
  const value = rawValue === -1 && !allowDownvote ? 1 : rawValue;
  const existing = await findVote(user.$id, targetType, targetId);
  let delta = 0;
  let vote: number | null = null;

  if (!existing) {
    await tables.votes.create({
      voter_id: user.$id, target_id: targetId, target_type: targetType as never, value,
    } as never);
    delta = value;
    vote = value;
  } else if (existing.value === value) {
    await tables.votes.delete(existing.$id);
    delta = -value;
    vote = null;
  } else {
    await tables.votes.update(existing.$id, { value } as never);
    delta = value - (existing.value ?? 0);
    vote = value;
  }
  // Read the pre-vote score first so the response is exact (no read-after-write lag dependence).
  const before = targetType === "post" ? await getPost(targetId) : targetType === "secret" ? await getSecret(targetId) : await getComment(targetId);
  const beforeScore = targetType === "comment" ? ((before as { score?: number } | null)?.score ?? 0) : ((before as { upvotes?: number } | null)?.upvotes ?? 0);
  await adjustScore(targetType, targetId, delta);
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
) {
  const comment = await tables.comments.create({
    target_id: targetId,
    target_type: targetType as never,
    author_id: user.$id, // stored server-side only; stripped by serializer for anonymous content
    body,
    is_anonymous: targetType === "secret",
    parent_id: parentId,
    score: 0,
  } as never);
  await adjustCount(targetType === "post" ? "posts" : "secrets", targetId, "comment_count", 1);
  await adjustUserCounter(user.$id, "comments_count", 1);

  // notifications (best-effort, de-duped per recipient). Targets point at THIS comment for deep-linking.
  const notified = new Set<string>();
  const send = async (recipientId: string, type: Parameters<typeof notify>[2], actorId: string) => {
    if (!recipientId || recipientId === user.$id || notified.has(recipientId)) return;
    notified.add(recipientId);
    await notify(recipientId, targetType === "secret" ? "" : actorId, type, "comment", comment.$id, body);
  };
  if (targetType === "secret") {
    const secret = await getSecret(targetId);
    if (parentId) {
      const parent = await getComment(parentId);
      await send(parent?.author_id ?? "", "secret_reply", "");
    }
    await send(secret?.author_id ?? "", "secret_reply", "");
  } else {
    if (parentId) {
      const parent = await getComment(parentId);
      await send(parent?.author_id ?? "", "reply", user.$id);
    }
    const post = await getPost(targetId);
    await send(post?.author_id ?? "", "reply", user.$id);
  }
  // @mentions (posts and secrets alike; secret mentions stay anonymous)
  for (const name of findMentions(body)) {
    const mentioned = await getUserByUsername(name).catch(() => null);
    if (mentioned) await send(mentioned.$id, "mention", user.$id);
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
export async function notifyCommunityPost(actor: Users, postId: string, communityId: string, title: string) {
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
      await notify(m.user_id, actor.$id, "community_post", "post", postId, label);
    }));
  } catch {
    /* best-effort */
  }
}

/** Notify users who opted in to secret alerts (deduped: 1/user/hour). */
export async function notifySecretPosted(actor: Users, secretId: string, preview: string) {
  try {
    let offset = 0;
    while (true) {
      const page = await listUsers(100, offset);
      await Promise.all(page.rows.map(async (u) => {
        if (u.$id === actor.$id) return;
        if (u.notify_secrets === false) return;
        const allowed = await checkRateLimit(`notif:secret_post:${u.$id}`, 1, 3600);
        if (!allowed) return;
        await notify(u.$id, "", "secret_post", "secret", secretId, preview.slice(0, 180));
      }));
      offset += page.rows.length;
      if (page.rows.length < 100 || offset >= 1000) break; // safety cap
    }
  } catch {
    /* best-effort */
  }
}

export async function sendCollabRequest(user: Users, postId: string) {
  const post = await getPost(postId);
  if (!post || post.is_removed) throw new HttpError(404, "That post doesn't exist.");
  if (post.author_id === user.$id) throw new HttpError(400, "That's your own post.");
  await notify(post.author_id, user.$id, "collab_request", "post", post.$id, post.title);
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
  let outName = file.name || "attachment";
  if (opts.secret && isImage) {
    // Re-encode: strips EXIF/location metadata before storage.
    const sharp = (await import("sharp")).default;
    data = await sharp(raw).rotate().jpeg({ quality: 82 }).toBuffer();
    outMime = "image/jpeg";
    outName = outName.replace(/\.[^.]+$/, "") + ".jpg";
  }
  const created = await storage.createFile({
    bucketId: ATTACHMENTS_BUCKET,
    fileId: ID.unique(),
    file: new File([new Uint8Array(data)], outName, { type: outMime }),
  });
  const row = await tables.attachments.create({
    file_id: created.$id, target_id: "", target_type: null, name: outName,
    mime: outMime, size: data.length, kind: isImage ? ("image" as never) : ("file" as never),
    uploader_id: user.$id,
  } as never);
  return row;
}

export async function linkAttachments(user: Users, targetType: "post" | "secret", targetId: string, ids: string[]) {
  if (ids.length === 0) return;
  if (ids.length > ATTACHMENT_CONFIG.maxFilesPerPost) throw new HttpError(400, `Up to ${ATTACHMENT_CONFIG.maxFilesPerPost} attachments per post.`);
  for (const id of ids) {
    const row = await getAttachment(id);
    if (!row || row.uploader_id !== user.$id) throw new HttpError(400, "An attachment doesn't belong to you.");
    if (row.target_id) throw new HttpError(400, "That attachment is already in use.");
    if (targetType === "secret" && row.kind !== "image") throw new HttpError(400, "Secrets accept images only.");
    await tables.attachments.update(row.$id, { target_id: targetId, target_type: targetType as never } as never);
  }
  // Mirror the file IDs onto the post/secret row itself (fast reads, spec requirement).
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const linked = await tables.attachments.list({ queries: (q: any) => [q.equal("target_type", targetType), q.equal("target_id", targetId), q.limit(20)] });
  const fileIds = linked.rows.map((r) => r.file_id);
  if (targetType === "post") await tables.posts.update(targetId, { attachment_ids: fileIds } as never);
  else await tables.secrets.update(targetId, { attachment_ids: fileIds } as never);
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

export async function moderateReport(admin: Users, reportId: string, action: "dismiss" | "remove" | "ban", note: string) {
  if ((action === "remove" || action === "ban") && !note.trim()) {
    throw new HttpError(400, "A note is required for remove and ban.");
  }
  const report = await getReport(reportId);
  if (!report) throw new HttpError(404, "Report not found.");
  if (report.status !== "pending") throw new HttpError(409, "Already reviewed.");

  let authorId = "";
  if (action === "remove" || action === "ban") {
    if (report.target_type === "post") {
      const post = await getPost(report.target_id);
      authorId = post?.author_id ?? "";
      if (post) {
        await tables.posts.update(post.$id, { is_removed: true } as never);
        if (post.type === "project" && post.status === "shipped") await adjustUserCounter(post.author_id, "shipped_count", -1);
      }
    } else if (report.target_type === "secret") {
      const secret = await getSecret(report.target_id);
      authorId = secret?.author_id ?? "";
      if (secret) await tables.secrets.update(secret.$id, { is_removed: true } as never);
    } else {
      const comment = await getComment(report.target_id);
      authorId = comment?.author_id ?? "";
      if (comment) await tables.comments.update(comment.$id, { is_removed: true } as never);
    }
  } else {
    // dismiss: resolve author for the log only where cheap
    if (report.target_type === "post") authorId = (await getPost(report.target_id))?.author_id ?? "";
    if (report.target_type === "secret") authorId = (await getSecret(report.target_id))?.author_id ?? "";
    if (report.target_type === "comment") authorId = (await getComment(report.target_id))?.author_id ?? "";
  }

  if (action === "ban") {
    if (!authorId) throw new HttpError(404, "Author not found.");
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
  if (targetType === "post") {
    const post = await getPost(targetId);
    if (!post || post.is_removed) throw new HttpError(404, "That post doesn't exist.");
    authorId = post.author_id;
    await tables.posts.update(post.$id, { is_removed: true } as never);
    if (post.type === "project" && post.status === "shipped") await adjustUserCounter(post.author_id, "shipped_count", -1);
  } else if (targetType === "secret") {
    const secret = await getSecret(targetId);
    if (!secret || secret.is_removed) throw new HttpError(404, "That secret doesn't exist.");
    authorId = secret.author_id;
    await tables.secrets.update(secret.$id, { is_removed: true } as never);
  } else {
    const comment = await getComment(targetId);
    if (!comment || comment.is_removed) throw new HttpError(404, "That comment doesn't exist.");
    authorId = comment.author_id ?? "";
    await tables.comments.update(comment.$id, { is_removed: true } as never);
    // Keep the parent's comment count honest.
    const parent = comment.target_type === "secret" ? await getSecret(comment.target_id) : await getPost(comment.target_id);
    if (parent) {
      const next = Math.max(0, (parent.comment_count ?? 1) - 1);
      if (comment.target_type === "secret") await tables.secrets.update(parent.$id, { comment_count: next } as never).catch(() => undefined);
      else await tables.posts.update(parent.$id, { comment_count: next } as never).catch(() => undefined);
    }
  }
  if (authorId && authorId !== admin.$id) {
    await notify(authorId, admin.$id, "admin_removed", targetType, targetId, `Removed by moderation: ${cleanReason}`);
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
  if (!viewerKey || viewerKey === authorId) return false;
  try {
    await tables.postViews.create({ post_id: postId, viewer_id: viewerKey } as never);
  } catch {
    return false; // already counted (unique violation) or storage error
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
