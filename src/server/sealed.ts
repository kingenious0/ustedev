/* eslint-disable @typescript-eslint/no-explicit-any */
import { tables } from "./appwrite";
import type { Users, Posts, Comments } from "./generated/appwrite/types";

/**
 * Sealed author links: the ONLY place anonymous authorship exists.
 * Server-only (API-key access). Never pass these rows (or user ids from
 * them) into page props, notifications, analytics, or admin screens.
 * The single exception is scripts/unseal.mjs (terminal-only, audited).
 */

export interface SealedPostAuthor { author_id: string; alias_name: string }
export interface SealedCommentAuthor { author_id: string; alias_name: string }

export async function getSealedPostAuthor(postId: string): Promise<SealedPostAuthor | null> {
  const res = await tables.sealedPostAuthors.list({
    queries: (q: any) => [q.equal("post_id", postId), q.limit(1)],
  }).catch(() => null);
  const row = (res as any)?.rows?.[0];
  return row ? { author_id: String(row.author_id), alias_name: String(row.alias_name) } : null;
}

export async function getSealedCommentAuthor(commentId: string): Promise<SealedCommentAuthor | null> {
  const res = await tables.sealedCommentAuthors.list({
    queries: (q: any) => [q.equal("comment_id", commentId), q.limit(1)],
  }).catch(() => null);
  const row = (res as any)?.rows?.[0];
  return row ? { author_id: String(row.author_id), alias_name: String(row.alias_name) } : null;
}

/** True when the user authored this post (named column, or sealed link for anonymous). Null-safe. */
export function isNamedPostAuthor(userId: string | null | undefined, post: Posts | null | undefined): boolean {
  return !!userId && !!post && post.author_id === userId;
}

export async function isPostAuthor(userId: string | null | undefined, post: Posts | null | undefined): Promise<boolean> {
  if (!userId || !post) return false;
  if (post.author_id) return post.author_id === userId;
  const sealed = await getSealedPostAuthor(post.$id).catch(() => null);
  return sealed?.author_id === userId;
}

export async function isCommentAuthor(userId: string | null | undefined, comment: Comments | null | undefined): Promise<boolean> {
  if (!userId || !comment) return false;
  if (comment.author_id) return comment.author_id === userId;
  const sealed = await getSealedCommentAuthor(comment.$id).catch(() => null);
  return sealed?.author_id === userId;
}

/** Bulk sealed post authors for feed rows (server-side view building only). */
export async function getSealedPostAuthorsFor(postIds: string[]): Promise<Map<string, SealedPostAuthor>> {
  const map = new Map<string, SealedPostAuthor>();
  const ids = [...new Set(postIds.filter(Boolean))];
  if (!ids.length) return map;
  const res = await tables.sealedPostAuthors.list({
    queries: (q: any) => [q.equal("post_id", ids), q.limit(500)],
  }).catch(() => null);
  for (const row of (res as any)?.rows ?? []) {
    map.set(String(row.post_id), { author_id: String(row.author_id), alias_name: String(row.alias_name) });
  }
  return map;
}

/** Bulk sealed comment authors for a thread (server-side view building only). */
export async function getSealedCommentAuthorsFor(commentIds: string[]): Promise<Map<string, SealedCommentAuthor>> {
  const map = new Map<string, SealedCommentAuthor>();
  if (!commentIds.length) return map;
  const res = await tables.sealedCommentAuthors.list({
    queries: (q: any) => [q.equal("comment_id", commentIds), q.limit(500)],
  }).catch(() => null);
  for (const row of (res as any)?.rows ?? []) {
    map.set(String(row.comment_id), { author_id: String(row.author_id), alias_name: String(row.alias_name) });
  }
  return map;
}

/** Author user-id for server-internal work (notifications/strikes) — never render. */
export async function resolvePostAuthorId(post: Posts | null | undefined): Promise<string> {
  if (!post) return "";
  if (post.author_id) return post.author_id;
  const sealed = await getSealedPostAuthor(post.$id).catch(() => null);
  return sealed?.author_id ?? "";
}

export async function resolveCommentAuthorId(comment: Comments | null | undefined): Promise<string> {
  if (!comment) return "";
  if (comment.author_id) return comment.author_id;
  const sealed = await getSealedCommentAuthor(comment.$id).catch(() => null);
  return sealed?.author_id ?? "";
}

/** Post ids sealed to this user (their anonymous posts). For "Your posts" only. */
export async function sealedPostIdsFor(userId: string): Promise<string[]> {
  const ids: string[] = [];
  let offset = 0;
  for (;;) {
    const res = await tables.sealedPostAuthors.list({
      queries: (q: any) => [q.equal("author_id", userId), q.limit(100), q.offset(offset)],
    }).catch(() => null);
    const rows = (res as any)?.rows ?? [];
    for (const r of rows) ids.push(String(r.post_id));
    offset += rows.length;
    if (rows.length < 100) break;
  }
  return ids;
}

/** Comment ids sealed to this user. For "Your posts" only. */
export async function sealedCommentIdsFor(userId: string): Promise<string[]> {
  const ids: string[] = [];
  let offset = 0;
  for (;;) {
    const res = await tables.sealedCommentAuthors.list({
      queries: (q: any) => [q.equal("author_id", userId), q.limit(100), q.offset(offset)],
    }).catch(() => null);
    const rows = (res as any)?.rows ?? [];
    for (const r of rows) ids.push(String(r.comment_id));
    offset += rows.length;
    if (rows.length < 100) break;
  }
  return ids;
}

/* ---------------- app_config ---------------- */

const CONFIG_DEFAULTS: Record<string, unknown> = {
  campus_intro: {
    active: true,
    body: "The campus feed for USTED students. Say what you can't say in the group chat.\nYour name is never shown to other students unless you choose it.",
  },
  rate_limits: { established: { posts: 10, comments: 40, votes: 180, reports: 15 }, new_account_hours: 48, new: { posts: 2, comments: 10, votes: 40, reports: 5 } },
  moderation: { auto_hide_reports: 3, auto_hide_image_reports: 2, strikes_for_ban_7d: 3, strikes_for_ban_30d: 6 },
  comment_bots: { paused: false },
  bot_posts: { paused: false },
  bot_likes: { paused: false },
  self_harm: { keywords: ["kill myself", "end my life", "want to die", "hurt myself", "no reason to live", "self harm", "self-harm"], counselling_contact: "USTED counselling contact — to be added by the founder.", emergency_contact: "Emergency contact — to be added by the founder.", message: "It sounds like you're going through a really hard time. You don't have to carry this alone — please reach out to someone you trust, or use the contacts below. Your post is anonymous; nothing here shows your name to other students." },
};

export async function getAppConfig<T = any>(key: string): Promise<T> {
  try {
    const res = await tables.appConfig.list({
      queries: (q: any) => [q.equal("key", key), q.limit(1)],
    });
    const row = res.rows[0] as any;
    if (row?.value_json) return JSON.parse(String(row.value_json)) as T;
  } catch { /* fall through to defaults */ }
  return (CONFIG_DEFAULTS[key] ?? {}) as T;
}

/* ---------------- user risk: strikes & timed bans ---------------- */

export interface UserRisk { strikes: number; banned_until: string }

export async function getUserRisk(userId: string): Promise<UserRisk> {
  const res = await tables.userRisk.list({
    queries: (q: any) => [q.equal("user_id", userId), q.limit(1)],
  }).catch(() => null);
  const row = (res as any)?.rows?.[0];
  return { strikes: Number(row?.strikes ?? 0), banned_until: String(row?.banned_until ?? "") };
}

export function isRiskBanned(risk: UserRisk, now = new Date()): boolean {
  return !!risk.banned_until && new Date(risk.banned_until).getTime() > now.getTime();
}

/** Apply one strike; 3+ strikes → 7-day ban, 6+ → 30-day ban (configurable). Returns new strike count. */
export async function appendStrike(userId: string): Promise<number> {
  if (!userId) return 0;
  const cfg = await getAppConfig<any>("moderation");
  const ban7At = Number(cfg?.strikes_for_ban_7d ?? 3);
  const ban30At = Number(cfg?.strikes_for_ban_30d ?? 6);
  const res = await tables.userRisk.list({
    queries: (q: any) => [q.equal("user_id", userId), q.limit(1)],
  }).catch(() => null);
  const row = (res as any)?.rows?.[0];
  const strikes = Number(row?.strikes ?? 0) + 1;
  let bannedUntil = String(row?.banned_until ?? "");
  const now = Date.now();
  const applyBan = (days: number) => {
    const until = new Date(now + days * 86400000).toISOString();
    if (!bannedUntil || new Date(bannedUntil).getTime() < new Date(until).getTime()) bannedUntil = until;
  };
  if (strikes >= ban30At) applyBan(30);
  else if (strikes >= ban7At) applyBan(7);
  if (row) {
    await tables.userRisk.update(row.$id, { strikes, banned_until: bannedUntil } as never).catch(() => undefined);
  } else {
    await tables.userRisk.create({ user_id: userId, strikes, banned_until: bannedUntil } as never).catch(() => undefined);
  }
  return strikes;
}

/* ---------------- self-harm support hook ---------------- */

export interface SelfHarmSupport { message: string; counselling_contact: string; emergency_contact: string }

/** Returns supportive copy when text matches configured self-harm keywords, else null. */
export async function selfHarmSupportFor(text: string): Promise<SelfHarmSupport | null> {
  const cfg = await getAppConfig<any>("self_harm");
  const keywords: string[] = Array.isArray(cfg?.keywords) ? cfg.keywords : [];
  const lower = text.toLowerCase();
  if (!keywords.some((k) => k && lower.includes(String(k).toLowerCase()))) return null;
  return {
    message: String(cfg?.message || (CONFIG_DEFAULTS.self_harm as any)?.message || ""),
    counselling_contact: String(cfg?.counselling_contact || ""),
    emergency_contact: String(cfg?.emergency_contact || ""),
  };
}
