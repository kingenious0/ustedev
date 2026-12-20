import { tables } from "./appwrite";
import type {
  Users, Communities, Posts, Secrets, Comments, Votes, Reports, Bans, Attachments,
} from "./generated/appwrite/types";

/* eslint-disable @typescript-eslint/no-explicit-any */
async function safeGet<T>(fn: () => Promise<T>): Promise<T | null> {
  try { return await fn(); } catch { return null; }
}

export async function getUserById(id: string): Promise<Users | null> {
  if (!id) return null;
  return safeGet(() => tables.users.get(id));
}
export async function getUserByUsername(username: string): Promise<Users | null> {
  const res = await tables.users.list({
    queries: (q: any) => [q.equal("username_lower", username.toLowerCase()), q.limit(1)],
  });
  return res.rows[0] ?? null;
}
export async function getUsersByIds(ids: string[]): Promise<Map<string, Users>> {
  const unique = [...new Set(ids.filter(Boolean))];
  const rows = await Promise.all(unique.map((id) => getUserById(id)));
  const map = new Map<string, Users>();
  rows.forEach((r) => { if (r) map.set(r.$id, r); });
  return map;
}

export async function getCommunityById(id: string): Promise<Communities | null> {
  if (!id) return null;
  return safeGet(() => tables.communities.get(id));
}
export async function getCommunityBySlug(slug: string): Promise<Communities | null> {
  const res = await tables.communities.list({
    queries: (q: any) => [q.equal("slug", slug), q.limit(1)],
  });
  return res.rows[0] ?? null;
}
export async function listCommunities(limit = 50) {
  return tables.communities.list({
    queries: (q: any) => [q.orderDesc("member_count"), q.limit(limit)],
  });
}
export async function getCommunitiesByIds(ids: string[]): Promise<Map<string, Communities>> {
  const unique = [...new Set(ids.filter(Boolean))];
  const rows = await Promise.all(unique.map((id) => getCommunityById(id)));
  const map = new Map<string, Communities>();
  rows.forEach((r) => { if (r) map.set(r.$id, r); });
  return map;
}

export interface PostListOptions {
  type?: string;
  types?: string[];
  communityId?: string;
  status?: string;
  tech?: string;
  authorId?: string;
  openToCollab?: boolean;
  collabIntent?: string;
  sort?: "new" | "top";
  limit?: number;
  offset?: number;
  cursorAfter?: string;
}

export async function listPosts(opts: PostListOptions = {}) {
  const queries: string[] = [];
  return tables.posts.list({
    queries: (q: any) => {
      if (opts.type) queries.push(q.equal("type", opts.type));
      if (opts.types?.length) queries.push(q.equal("type", opts.types));
      if (opts.communityId) queries.push(q.equal("community_id", opts.communityId));
      if (opts.status) queries.push(q.equal("status", opts.status));
      if (opts.tech) queries.push(q.contains("tech_stack", opts.tech));
      if (opts.authorId) queries.push(q.equal("author_id", opts.authorId));
      if (opts.openToCollab) queries.push(q.equal("is_open_to_collab", true));
      if (opts.collabIntent) queries.push(q.equal("collab_intent", opts.collabIntent));
      queries.push(q.equal("is_removed", false));
      queries.push(q.orderDesc("is_pinned"));
      queries.push(opts.sort === "top" ? q.orderDesc("upvotes") : q.orderDesc("$createdAt"));
      if (opts.cursorAfter) queries.push(q.cursorAfter(opts.cursorAfter));
      else if (opts.offset) queries.push(q.offset(opts.offset));
      queries.push(q.limit(opts.limit ?? 20));
      return queries;
    },
  });
}
export async function getPost(id: string): Promise<Posts | null> {
  return safeGet(() => tables.posts.get(id));
}

export async function listSecrets(limit = 20, offset = 0, sort: "new" | "top" = "new") {
  return tables.secrets.list({
    queries: (q: any) => [
      q.equal("is_removed", false),
      sort === "top" ? q.orderDesc("upvotes") : q.orderDesc("$createdAt"),
      q.limit(limit),
      q.offset(offset),
    ],
  });
}
export async function getSecret(id: string): Promise<Secrets | null> {
  return safeGet(() => tables.secrets.get(id));
}

export async function listComments(targetType: string, targetId: string) {
  return tables.comments.list({
    queries: (q: any) => [
      q.equal("target_type", targetType),
      q.equal("target_id", targetId),
      q.equal("is_removed", false),
      q.orderAsc("$createdAt"),
      q.limit(100),
    ],
  });
}

export async function findVote(voterId: string, targetType: string, targetId: string): Promise<Votes | null> {
  const res = await tables.votes.list({
    queries: (q: any) => [
      q.equal("voter_id", voterId),
      q.equal("target_type", targetType),
      q.equal("target_id", targetId),
      q.limit(1),
    ],
  });
  return res.rows[0] ?? null;
}
export async function getVotesFor(voterId: string | null, targetType: string, targetIds: string[]): Promise<Map<string, number>> {
  const map = new Map<string, number>();
  if (!voterId || targetIds.length === 0) return map;
  const res = await tables.votes.list({
    queries: (q: any) => [q.equal("voter_id", voterId), q.equal("target_type", targetType), q.limit(500)],
  });
  for (const v of res.rows) if (targetIds.includes(v.target_id)) map.set(v.target_id, v.value ?? 0);
  return map;
}

/** Poll option vote counts for one post (counts only — voter ids never leave the server). */
export async function getPollCounts(postId: string): Promise<number[]> {
  const res = await tables.votes.list({
    queries: (q: any) => [q.equal("target_type", "post"), q.equal("target_id", postId), q.limit(5000)],
  }).catch(() => ({ rows: [] as any[] }));
  const counts: number[] = [];
  for (const v of res.rows as any[]) {
    const idx = Number(v.poll_option ?? -1);
    if (Number.isInteger(idx) && idx >= 0) counts[idx] = (counts[idx] ?? 0) + 1;
  }
  return counts;
}

/** Fetch posts by id (for sealed "Your posts" lists). Missing ids are skipped. */
export async function getPostsByIds(ids: string[]): Promise<Posts[]> {
  const unique = [...new Set(ids.filter(Boolean))];
  const rows = await Promise.all(unique.map((id) => getPost(id)));
  return rows.filter((r): r is Posts => !!r && !r.is_removed);
}

export async function getCommentById(id: string): Promise<Comments | null> {
  return safeGet(() => tables.comments.get(id));
}

/** Total view counts per post from the daily rollup (no viewer identity involved). */
export async function getViewCountsForPosts(postIds: string[]): Promise<Map<string, number>> {
  const map = new Map<string, number>();
  const ids = [...new Set(postIds.filter(Boolean))];
  if (!ids.length) return map;
  const res = await tables.postViewsDaily.list({
    queries: (q: any) => [q.equal("post_id", ids), q.limit(1000)],
  }).catch(() => ({ rows: [] as any[] }));
  for (const r of res.rows as any[]) {
    map.set(String(r.post_id), (map.get(String(r.post_id)) ?? 0) + Number(r.count ?? 0));
  }
  return map;
}

export async function findMembership(userId: string, communityId: string) {
  const res = await tables.communityMembers.list({
    queries: (q: any) => [q.equal("user_id", userId), q.equal("community_id", communityId), q.limit(1)],
  });
  return res.rows[0] ?? null;
}
export async function listMemberships(userId: string) {
  return tables.communityMembers.list({
    queries: (q: any) => [q.equal("user_id", userId), q.limit(200)],
  });
}

export async function listCommunityMembers(communityId: string, limit = 500) {
  return tables.communityMembers.list({
    queries: (q: any) => [q.equal("community_id", communityId), q.limit(limit)],
  });
}

export async function listUsers(limit = 200, offset = 0) {
  return tables.users.list({
    queries: (q: any) => [q.limit(limit), q.offset(offset)],
  });
}

export async function listRecentNotifications(recipientId: string, type: string, limit = 20) {
  return tables.notifications.list({
    queries: (q: any) => [q.equal("recipient_id", recipientId), q.equal("type", type), q.orderDesc("$createdAt"), q.limit(limit)],
  });
}
export async function findFollow(followerId: string, followeeId: string) {
  const res = await tables.follows.list({
    queries: (q: any) => [q.equal("follower_id", followerId), q.equal("followee_id", followeeId), q.limit(1)],
  });
  return res.rows[0] ?? null;
}
export async function findActiveBan(userId: string): Promise<Bans | null> {
  if (!userId) return null;
  const res = await tables.bans.list({
    queries: (q: any) => [q.equal("user_id", userId), q.equal("is_active", true), q.limit(1)],
  });
  return res.rows[0] ?? null;
}
export async function listReportsByStatus(status: string) {
  return tables.reports.list({
    queries: (q: any) => [q.equal("status", status), q.orderAsc("$createdAt"), q.limit(100)],
  });
}
export async function listActiveBans() {
  return tables.bans.list({
    queries: (q: any) => [q.equal("is_active", true), q.orderDesc("$createdAt"), q.limit(100)],
  });
}
export async function getReport(id: string): Promise<Reports | null> {
  return safeGet(() => tables.reports.get(id));
}
export async function getComment(id: string): Promise<Comments | null> {
  return safeGet(() => tables.comments.get(id));
}

export async function getUserByPhone(phone: string): Promise<Users | null> {
  const res = await tables.users.list({
    queries: (q: any) => [q.equal("phone", phone), q.limit(1)],
  });
  return res.rows[0] ?? null;
}
export async function getUserByStudentId(studentId: string): Promise<Users | null> {
  const res = await tables.users.list({
    queries: (q: any) => [q.equal("student_id", studentId), q.limit(1)],
  });
  return res.rows[0] ?? null;
}
export async function listCommentsByAuthor(authorId: string) {
  return tables.comments.list({
    queries: (q: any) => [q.equal("author_id", authorId), q.equal("is_removed", false), q.orderDesc("$createdAt"), q.limit(30)],
  });
}
export async function listAttachmentsFor(targetType: string, targetIds: string[]): Promise<Map<string, Attachments[]>> {
  const map = new Map<string, Attachments[]>();
  if (targetIds.length === 0) return map;
  const res = await tables.attachments.list({
    queries: (q: any) => [q.equal("target_type", targetType), q.equal("target_id", targetIds), q.limit(500)],
  });
  for (const a of res.rows) {
    const arr = map.get(a.target_id ?? "") ?? [];
    arr.push(a);
    map.set(a.target_id ?? "", arr);
  }
  return map;
}
export async function getAttachment(id: string): Promise<Attachments | null> {
  return safeGet(() => tables.attachments.get(id));
}
export async function listNotifications(recipientId: string, onlyUnread = false) {
  return tables.notifications.list({
    queries: (q: any) => {
      const qs = [q.equal("recipient_id", recipientId), q.orderDesc("$createdAt"), q.limit(60)];
      if (onlyUnread) qs.splice(1, 0, q.equal("is_read", false));
      return qs;
    },
  });
}
export async function countUnreadNotifications(recipientId: string): Promise<number> {
  const res = await tables.notifications.list({
    queries: (q: any) => [q.equal("recipient_id", recipientId), q.equal("is_read", false), q.limit(1)],
  });
  return res.total;
}
export async function searchPosts(q: string, limit = 20) {
  const byTitle = await tables.posts.list({
    queries: (qq: any) => [qq.contains("title", q), qq.equal("is_removed", false), qq.orderDesc("$createdAt"), qq.limit(limit)],
  });
  return byTitle.rows;
}
export async function searchCommunities(q: string) {
  const bySlug = await tables.communities.list({
    queries: (qq: any) => [qq.contains("slug", q.toLowerCase()), qq.limit(20)],
  });
  return bySlug.rows;
}
export async function searchUsers(q: string) {
  const res = await tables.users.list({
    queries: (qq: any) => [qq.contains("username_lower", q.toLowerCase()), qq.limit(20)],
  });
  return res.rows;
}

export async function getSavesFor(userId: string | null, targetType: string, targetIds: string[]): Promise<Map<string, boolean>> {
  const map = new Map<string, boolean>();
  if (!userId || targetIds.length === 0) return map;
  const res = await tables.saves.list({
    queries: (q: any) => [q.equal("user_id", userId), q.equal("target_type", targetType), q.equal("target_id", targetIds), q.limit(500)],
  });
  for (const s of res.rows) map.set(s.target_id, true);
  return map;
}
export async function findSave(userId: string, targetType: string, targetId: string) {
  const res = await tables.saves.list({
    queries: (q: any) => [q.equal("user_id", userId), q.equal("target_type", targetType), q.equal("target_id", targetId), q.limit(1)],
  });
  return res.rows[0] ?? null;
}

export async function listUserSaves(userId: string) {
  return tables.saves.list({
    queries: (q: any) => [q.equal("user_id", userId), q.orderDesc("$createdAt"), q.limit(200)],
  });
}
export async function listUserHidden(userId: string) {
  return tables.hiddenItems.list({
    queries: (q: any) => [q.equal("user_id", userId), q.orderDesc("$createdAt"), q.limit(500)],
  });
}
export async function findHidden(userId: string, targetType: string, targetId: string) {
  const res = await tables.hiddenItems.list({
    queries: (q: any) => [q.equal("user_id", userId), q.equal("target_type", targetType), q.equal("target_id", targetId), q.limit(1)],
  });
  return res.rows[0] ?? null;
}
export async function getHiddenKeySet(userId: string | null): Promise<Set<string>> {
  const set = new Set<string>();
  if (!userId) return set;
  const res = await listUserHidden(userId);
  for (const h of res.rows) set.add(`${h.target_type}:${h.target_id}`);
  return set;
}

export async function listCommentsByAuthorPaged(authorId: string, limit = 20, offset = 0) {
  return tables.comments.list({
    queries: (q: any) => [
      q.equal("author_id", authorId),
      q.equal("target_type", "post"), // never surface secret comments on profiles
      q.equal("is_removed", false),
      q.orderDesc("$createdAt"),
      q.limit(limit),
      q.offset(offset),
    ],
  });
}
export async function getPostViewsDaily(postId: string, sinceDay: string) {
  return tables.postViewsDaily.list({
    queries: (q: any) => [q.equal("post_id", postId), q.greaterThanEqual("day", sinceDay), q.limit(200)],
  });
}
export async function getPostViewsDailyForPosts(postIds: string[], sinceDay: string) {
  if (postIds.length === 0) return { rows: [] as Awaited<ReturnType<typeof getPostViewsDaily>>["rows"], total: 0 };
  return tables.postViewsDaily.list({
    queries: (q: any) => [q.equal("post_id", postIds), q.greaterThanEqual("day", sinceDay), q.limit(1000)],
  });
}

/** Deduped profile views inside a day range (self-views are never recorded). */
export async function getProfileViewsCount(userId: string, sinceDay: string): Promise<number> {
  const res = await tables.profileViews.list({
    queries: (q: any) => [q.equal("profile_user_id", userId), q.greaterThanEqual("day", sinceDay), q.limit(1)],
  });
  return res.total;
}

/** Post + comment creation timestamps for the activity heatmap. */
export async function listActivitySince(authorId: string, sinceIso: string): Promise<string[]> {
  const [posts, comments] = await Promise.all([
    tables.posts.list({
      queries: (q: any) => [q.equal("author_id", authorId), q.equal("is_removed", false), q.greaterThanEqual("$createdAt", sinceIso), q.select(["$createdAt"]), q.limit(500)],
    }),
    tables.comments.list({
      queries: (q: any) => [q.equal("author_id", authorId), q.equal("target_type", "post"), q.equal("is_removed", false), q.greaterThanEqual("$createdAt", sinceIso), q.select(["$createdAt"]), q.limit(500)],
    }),
  ]);
  return [...posts.rows, ...comments.rows].map((r) => r.$createdAt);
}

/** Collab requests someone sent this user (powers the "Collab inquiries" insight). */
export async function countCollabRequests(userId: string): Promise<number> {
  const res = await tables.notifications.list({
    queries: (q: any) => [q.equal("recipient_id", userId), q.equal("type", "collab_request"), q.limit(1)],
  });
  return res.total;
}

/* ---- Live bot accounts (admin/cron surfaces only) ---- */

export async function listBotUsers() {
  return tables.users.list({
    queries: (q: any) => [q.equal("is_bot", true), q.orderAsc("username"), q.limit(50)],
  });
}

export async function listRecentBotLogs(limit = 10) {
  return tables.botLogs.list({
    queries: (q: any) => [q.orderDesc("$createdAt"), q.limit(limit)],
  });
}

export async function listBotLogsSince(botUserId: string, sinceIso: string, limit = 100) {
  return tables.botLogs.list({
    queries: (q: any) => [q.equal("bot_user_id", botUserId), q.greaterThanEqual("$createdAt", sinceIso), q.orderDesc("$createdAt"), q.limit(limit)],
  });
}

export async function listAllBotLogs(botUserId: string, limit = 200) {
  return tables.botLogs.list({
    queries: (q: any) => [q.equal("bot_user_id", botUserId), q.orderDesc("$createdAt"), q.limit(limit)],
  });
}

export async function listDueBotSchedule(nowIso: string, limit = 20) {
  return tables.botSchedule.list({
    queries: (q: any) => [q.equal("status", "pending"), q.lessThanEqual("due_at", nowIso), q.orderAsc("due_at"), q.limit(limit)],
  });
}

export async function listBotScheduleAll(limit = 500) {
  return tables.botSchedule.list({
    queries: (q: any) => [q.orderDesc("due_at"), q.limit(limit)],
  });
}

export async function findBotLog(botUserId: string, action: string, detail: string) {
  const res = await tables.botLogs.list({
    queries: (q: any) => [q.equal("bot_user_id", botUserId), q.equal("action", action), q.equal("detail", detail.slice(0, 500)), q.limit(1)],
  });
  return res.rows[0] ?? null;
}

/* ---- Collab tasks ("I'll help with this") ---- */

export async function listCollabTasks(postId: string) {
  return tables.collabTasks.list({
    queries: (q: any) => [q.equal("post_id", postId), q.orderAsc("$createdAt"), q.limit(20)],
  });
}

export async function listTasksClaimedBy(userId: string) {
  return tables.collabTasks.list({
    queries: (q: any) => [q.equal("claimed_by", userId), q.equal("status", "claimed"), q.orderAsc("$createdAt"), q.limit(10)],
  });
}

export async function listOpenTasks(limit = 30) {
  return tables.collabTasks.list({
    queries: (q: any) => [q.equal("status", "open"), q.orderAsc("$createdAt"), q.limit(limit)],
  });
}

export async function getCollabTask(id: string) {
  return safeGet(() => tables.collabTasks.get(id));
}

/** Open-task counts per post id (for collab-board rows). */
export async function countOpenTasksForPosts(postIds: string[]): Promise<Map<string, number>> {
  const map = new Map<string, number>();
  if (postIds.length === 0) return map;
  const res = await tables.collabTasks.list({
    queries: (q: any) => [q.equal("post_id", postIds), q.equal("status", "open"), q.limit(500)],
  });
  for (const t of res.rows) map.set(t.post_id ?? "", (map.get(t.post_id ?? "") ?? 0) + 1);
  return map;
}

/** Admin-pinned welcome announcement (singleton row id "welcome"), or null. */
export async function getWelcomeAnnouncement() {
  return safeGet(() => tables.announcements.get("welcome"));
}

export async function getUserByLinkedGithubAccountId(accountId: string): Promise<Users | null> {
  if (!accountId) return null;
  const res = await tables.users.list({
    queries: (q: any) => [q.equal("linked_github_account_id", accountId), q.limit(1)],
  });
  return res.rows[0] ?? null;
}

export async function getUserByLinkedGoogleAccountId(accountId: string): Promise<Users | null> {
  if (!accountId) return null;
  const res = await tables.users.list({
    queries: (q: any) => [q.equal("linked_google_account_id", accountId), q.limit(1)],
  });
  return res.rows[0] ?? null;
}

export async function getBotSettings() {
  return safeGet(() => tables.botSettings.get("global"));
}

/** All project-type posts by a user, newest first (for the pin picker). */
export async function listUserProjects(userId: string) {
  return tables.posts.list({
    queries: (q: any) => [q.equal("author_id", userId), q.equal("type", "project"), q.equal("is_removed", false), q.orderDesc("$createdAt"), q.limit(50)],
  });
}
