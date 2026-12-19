/* eslint-disable @typescript-eslint/no-explicit-any */
import { randomInt } from "node:crypto";
import { tables, tablesDB, DB_ID } from "./appwrite";
import { HttpError } from "./auth";

/**
 * Ambient social proof: 50 like-only bot accounts push scores toward a
 * realistic per-target target, slowly and capped by age.
 * Bots never post or comment, never downvote, never vote on bot content,
 * and their identities are never exposed (votes are counts-only in the UI).
 */

export const BOT_VOTE_WEIGHT = 10;
export const POST_SCORE_CAP = 220;
export const COMMENT_SCORE_CAP = 80;

/** Weighted target draw: posts 10–200 (most 20–80), comments 0–50 (most 2–15). */
export function drawTargetLikes(kind: "post" | "comment"): number {
  const r = randomInt(1, 1001) / 1000;
  if (kind === "post") {
    if (r < 0.62) return randomInt(20, 81);
    if (r < 0.92) return randomInt(80, 151);
    return randomInt(150, 201);
  }
  if (r < 0.75) return randomInt(2, 16);
  if (r < 0.95) return randomInt(16, 41);
  return randomInt(40, 51);
}

/**
 * Age-based ceiling so nothing looks instant: <1h → under 15,
 * 12–24h → 15–60, 48h+ → target. Hard caps always apply.
 */
export function ageScoreCap(kind: "post" | "comment", ageHours: number, target: number): number {
  const cap = kind === "post" ? POST_SCORE_CAP : COMMENT_SCORE_CAP;
  const t = Math.min(Math.max(target, 0), cap);
  let v: number;
  if (ageHours < 1) v = 14 * Math.max(ageHours, 0);
  else if (ageHours < 12) v = 14 + ((ageHours - 1) / 11) * 46; // 14 → 60
  else if (ageHours < 48) v = 60 + ((ageHours - 12) / 36) * Math.max(t - 60, 0); // 60 → target
  else v = t;
  return Math.min(Math.floor(v), t, cap);
}

interface LikeBot { id: string; username: string }

async function listLikeBots(): Promise<LikeBot[]> {
  const res = await tables.users.list({
    queries: (q: any) => [q.equal("is_bot", true), q.equal("bot_persona", "like-bot"), q.limit(100)],
  }).catch(() => ({ rows: [] as any[] }));
  return (res.rows as any[]).map((u) => ({ id: String(u.$id), username: String(u.username) }));
}

interface Candidate { targetType: "post" | "comment"; targetId: string; score: number; target: number; ageHours: number; authorIsBot: boolean }

async function recentCandidates(botIds: Set<string>): Promise<Candidate[]> {
  const out: Candidate[] = [];
  const now = Date.now();
  const postsRes = await tables.posts.list({ queries: (q: any) => [q.equal("is_removed", false), q.orderDesc("$createdAt"), q.limit(60)] }).catch(() => ({ rows: [] as any[] }));
  for (const p of postsRes.rows as any[]) {
    out.push({ targetType: "post", targetId: p.$id, score: Number(p.upvotes ?? 0), target: Number(p.target_likes ?? 0) || drawTargetLikes("post"), ageHours: (now - new Date(p.$createdAt).getTime()) / 3600000, authorIsBot: !p.is_anonymous && botIds.has(String(p.author_id ?? "")) });
  }
  const commentsRes = await tables.comments.list({ queries: (q: any) => [q.equal("is_removed", false), q.orderDesc("$createdAt"), q.limit(60)] }).catch(() => ({ rows: [] as any[] }));
  for (const c of commentsRes.rows as any[]) {
    out.push({ targetType: "comment", targetId: c.$id, score: Number(c.score ?? 0), target: Number(c.target_likes ?? 0) || drawTargetLikes("comment"), ageHours: (now - new Date(c.$createdAt).getTime()) / 3600000, authorIsBot: !c.is_anonymous && botIds.has(String(c.author_id ?? "")) });
  }
  return out;
}

async function hourlyBotScore(targetType: string, targetId: string): Promise<number> {
  const since = new Date(Date.now() - 3600000).toISOString();
  const res = await tables.botLogs.list({
    queries: (q: any) => [q.equal("target_type", targetType), q.equal("target_id", targetId), q.equal("action", "bot_like"), q.greaterThanEqual("$createdAt", since), q.limit(100)],
  }).catch(() => ({ rows: [] as any[] }));
  return (res.rows as any[]).reduce((a, r) => a + Number(r.weight ?? BOT_VOTE_WEIGHT), 0);
}

/**
 * One tick of ambient likes. Picks 5–15 targets, applies at most one bot vote
 * per target per tick (weight 10) within the hourly budget and age cap.
 * Paused via the same moderation toggle as all bot activity.
 */
export async function runLikeDrip(opts: { dryRun?: boolean } = {}): Promise<string[]> {
  const actions: string[] = [];
  const bots = await listLikeBots();
  if (bots.length === 0) return actions;
  const botIds = new Set(bots.map((b) => b.id));
  const candidates = (await recentCandidates(botIds))
    .filter((c) => !c.authorIsBot)
    .filter((c) => {
      const cap = ageScoreCap(c.targetType, c.ageHours, c.target);
      return cap - c.score >= BOT_VOTE_WEIGHT;
    });
  if (candidates.length === 0) return actions;
  // Shuffle and cap how many targets this tick touches (5–15).
  const budgetTargets = randomInt(5, 16);
  const shuffled = [...candidates].sort(() => Math.random() - 0.5).slice(0, budgetTargets);

  for (const cand of shuffled) {
    const cap = ageScoreCap(cand.targetType, cand.ageHours, cand.target);
    const hourBudget = 20; // max score points/hour per target
    const appliedThisHour = await hourlyBotScore(cand.targetType, cand.targetId);
    if (appliedThisHour + BOT_VOTE_WEIGHT > hourBudget) continue;
    if (cap - cand.score < BOT_VOTE_WEIGHT) continue;

    // Pick a bot that hasn't voted on this target yet.
    const existing = await tables.votes.list({ queries: (q: any) => [q.equal("target_type", cand.targetType), q.equal("target_id", cand.targetId), q.limit(100)] }).catch(() => ({ rows: [] as any[] }));
    const voted = new Set((existing.rows as any[]).map((v) => String(v.voter_id)));
    const eligible = bots.filter((b) => !voted.has(b.id));
    if (eligible.length === 0) continue;
    const bot = eligible[randomInt(eligible.length)];

    if (opts.dryRun) { actions.push(`[dry-run] bot like ${cand.targetType} ${cand.targetId.slice(-6)} by @${bot.username}`); continue; }
    try {
      // Never downvote; weight 10; humans stay at weight 1.
      await tables.votes.create({ voter_id: bot.id, target_id: cand.targetId, target_type: cand.targetType as never, value: 1, weight: BOT_VOTE_WEIGHT } as never);
    } catch { continue; } // unique-index race: skip
    const tableId = cand.targetType === "post" ? "posts" : "comments";
    const column = cand.targetType === "post" ? "upvotes" : "score";
    await tablesDB.incrementRowColumn({ databaseId: DB_ID, tableId, rowId: cand.targetId, column, value: BOT_VOTE_WEIGHT }).catch(() => undefined);
    await tables.botLogs.create({ bot_user_id: bot.id, bot_username: bot.username, action: "bot_like", target_type: cand.targetType, target_id: cand.targetId, weight: BOT_VOTE_WEIGHT, detail: `+${BOT_VOTE_WEIGHT} toward ${cand.target}` } as never).catch(() => undefined);
    actions.push(`bot like ${cand.targetType} ${cand.targetId.slice(-6)} by @${bot.username}`);
  }
  return actions;
}

/** Enforced when a bot account tries to act through the switcher: vote-only. */
export async function assertBotMayAct(botId: string, action: "vote" | "post" | "comment"): Promise<void> {
  if (action === "vote") return;
  const u = await tables.users.get(botId).catch(() => null);
  if (u?.is_bot || (u as any)?.bot_persona === "like-bot") throw new HttpError(403, "Like-only bots can vote but never post or comment.");
}
