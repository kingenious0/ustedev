import { ID } from "node-appwrite";
import { tables, tablesDB, DB_ID, storage, AVATARS_BUCKET, AVATAR_BASE, PROJECT_ID } from "./appwrite";
import { HttpError } from "./auth";
import {
  findVote, getPost, getSecret, getComment, getReport,
  findMembership, findFollow, getCommunityBySlug, getUserById,
} from "./repos";
import type { Users } from "./generated/appwrite/types";

type Votes = Awaited<ReturnType<typeof findVote>>;

async function adjustColumn(tableId: string, rowId: string, column: string, delta: number) {
  if (delta === 0) return;
  const params = { databaseId: DB_ID, tableId, rowId, column, value: Math.abs(delta) };
  if (delta > 0) await tablesDB.incrementRowColumn(params);
  else await tablesDB.decrementRowColumn(params);
}
async function adjustScore(targetType: string, targetId: string, delta: number) {
  try {
    await adjustColumn(targetType === "post" ? "posts" : "secrets", targetId, "upvotes", delta);
  } catch { /* drift is repaired by reconcile script */ }
}
async function adjustCount(tableId: string, rowId: string, column: string, delta: number) {
  try {
    await adjustColumn(tableId, rowId, column, delta);
  } catch { /* ignore */ }
}

export async function castVote(
  user: Users, targetType: "post" | "secret", targetId: string,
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
  await adjustScore(targetType, targetId, delta);
  const doc = targetType === "post" ? await getPost(targetId) : await getSecret(targetId);
  return { score: doc?.upvotes ?? 0, vote };
}

export async function toggleCommunityMembership(user: Users, communityId: string): Promise<boolean> {
  const existing = await findMembership(user.$id, communityId);
  if (existing) {
    await tables.communityMembers.delete(existing.$id);
    await adjustCount("communities", communityId, "member_count", -1);
    return false;
  }
  await tables.communityMembers.create({ user_id: user.$id, community_id: communityId } as never);
  await adjustCount("communities", communityId, "member_count", 1);
  return true;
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
  } as never);
  await adjustCount(targetType === "post" ? "posts" : "secrets", targetId, "comment_count", 1);
  return comment;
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
      if (post) await tables.posts.update(post.$id, { is_removed: true } as never);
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

export async function uploadAvatar(user: Users, file: File): Promise<string> {
  const allowed = ["image/png", "image/jpeg", "image/webp"];
  if (!allowed.includes(file.type)) throw new HttpError(400, "Use a PNG, JPG, or WebP image.");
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

export async function bumpPostCount(userId: string) {
  await adjustCount("users", userId, "post_count", 1);
}
export { getUserById };
