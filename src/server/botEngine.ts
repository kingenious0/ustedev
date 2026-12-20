/* eslint-disable @typescript-eslint/no-explicit-any */
import { tables, usersAdmin } from "./appwrite";
import {
  listBotUsers, listPosts, listSecrets, listComments, getPost, getSecret, listCommunities,
  listBotLogsSince, listAllBotLogs, listRecentBotLogs, findBotLog,
  listDueBotSchedule, listBotScheduleAll, getBotSettings,
  listCollabTasks, listOpenTasks, listTasksClaimedBy,
} from "./repos";
import { getAppConfig } from "./sealed";
import {
  BOT_PERSONAS, personaForUsername, inferTopics,
  type BotPersona, type BotTextTemplate,
} from "../lib/bot-personas";
import {
  activityFactor, isRawSecretsTime, nextWindowDue,
} from "../../scripts/bots/schedule";
import type { Users, Posts, Secrets } from "./generated/appwrite/types";

/**
 * Live-bot engine (v2): topic-matched, schedule-aware, abstains when it
 * has nothing relevant to say. Content actions ALWAYS go through the
 * public API routes with a real bot session cookie — never direct DB
 * writes. Direct writes are limited to bot_logs (audit + limits) and
 * bot_schedule (planned/staggered actions).
 *
 * Daily limits (from bot_logs): 1 post-or-secret, 2 comments/replies,
 * 3 upvotes per bot per 24h. Comments/votes require a topic shared by
 * the target, the persona's allowedTopics, and the chosen template.
 */

const DAY_MS = 24 * 3600 * 1000;
const rnd = () => Math.random();
const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const choice = <T,>(arr: T[]): T | null => (arr.length ? arr[Math.floor(rnd() * arr.length)] : null);

/* ---------------- pause switch ---------------- */

export async function ensureBotSettings() {
  const existing = await getBotSettings();
  if (existing) return existing;
  return tables.botSettings.create({ paused: false } as never, { rowId: "global" });
}

export async function isBotsPaused(): Promise<boolean> {
  const s = await ensureBotSettings().catch(() => null);
  return !!s?.paused;
}

export async function setBotsPaused(paused: boolean) {
  const existing = await getBotSettings();
  if (!existing) return ensureBotSettings().then(() => tables.botSettings.update("global", { paused } as never));
  return tables.botSettings.update("global", { paused } as never);
}

/**
 * Per-system pause switches (app_config keys bot_posts / bot_likes /
 * comment_bots). The legacy global switch still gates post + like bots,
 * but comment bots ignore it — they run unless their own switch is off.
 */
export async function getBotSystemPauses() {
  const globalPaused = await isBotsPaused().catch(() => false);
  const [postsCfg, likesCfg, commentCfg] = await Promise.all([
    getAppConfig<{ paused?: boolean }>("bot_posts").catch(() => ({ paused: false })),
    getAppConfig<{ paused?: boolean }>("bot_likes").catch(() => ({ paused: false })),
    getAppConfig<{ paused?: boolean }>("comment_bots").catch(() => ({ paused: false })),
  ]);
  return {
    postsPaused: globalPaused || !!postsCfg?.paused,
    likesPaused: globalPaused || !!likesCfg?.paused,
    commentPaused: !!commentCfg?.paused,
  };
}

/* ---------------- logging + daily limits ---------------- */

async function logBotAction(bot: Users, action: string, targetType: string, targetId: string, detail: string) {
  await tables.botLogs.create({
    bot_user_id: bot.$id,
    bot_username: bot.username,
    action,
    target_type: targetType,
    target_id: targetId,
    detail: detail.slice(0, 500),
  } as never).catch(() => undefined);
}

function categorize(action: string): "posts" | "comments" | "votes" | "tasks" | "taskCreates" | null {
  const a = action.replace(/^seed_/, "");
  if (a === "post" || a === "secret") return "posts";
  if (a === "comment" || a === "secret_reply" || a === "comment_reply") return "comments";
  if (a === "vote") return "votes";
  if (a === "task_claim" || a === "task_done") return "tasks";
  if (a === "task_create") return "taskCreates";
  return null;
}

interface DailyCounts { posts: number; comments: number; votes: number; tasks: number; taskCreates: number }
async function getDailyCounts(botUserId: string): Promise<DailyCounts> {
  const sinceIso = new Date(Date.now() - DAY_MS).toISOString();
  const rows = (await listBotLogsSince(botUserId, sinceIso, 100)).rows;
  const counts: DailyCounts = { posts: 0, comments: 0, votes: 0, tasks: 0, taskCreates: 0 };
  for (const l of rows) {
    const c = categorize(String(l.action ?? ""));
    if (c) counts[c]++;
  }
  return counts;
}
const LIMITS: DailyCounts = { posts: 1, comments: 2, votes: 3, tasks: 1, taskCreates: 1 };

/** Weekly Team prompts (posted once per week by the UsteDev Team account, Ghana=UTC). */
const WEEKLY_ANCHORS: Array<{ day: number; username: string; title: string; body: string; community_slug: string }> = [
  {
    day: 5, username: "ustedev_team", community_slug: "webdev",
    title: "Friday check-in — what did you finish this week?",
    body: "Friday check-in from the UsteDev Team. Post what you shipped, however small: a feature, a fix, a finished assignment draft. Small counts. Screenshots and repo links welcome — showing progress is the whole point.",
  },
  {
    day: 0, username: "ustedev_team", community_slug: "your-campus-experience",
    title: "Sunday reset — one campus thing to fix this week",
    body: "Sunday reset thread from the UsteDev Team. Name one campus thing that needs fixing this week — a queue, a form, a timetable clash — and what 'fixed' would actually look like. Honest, specific, no naming individuals.",
  },
];

/** Task ideas attached to Team posts — none: Team posts prompts and polls only, no fake tasks. */
const TASK_IDEAS: Record<string, string[]> = {
  team: [],
};

/* ---------------- sessions + API ---------------- */

interface BotSessionCtx {
  origin: string;
  byUsername: Map<string, Users>;
  cache: Map<string, { secret: string; sessionId: string }>;
}
async function secretFor(ctx: BotSessionCtx, bot: Users): Promise<string> {
  const key = bot.username.toLowerCase();
  let s = ctx.cache.get(key);
  if (!s) {
    const session = (await usersAdmin.createSession(bot.$id)) as unknown as { secret?: string; $id?: string };
    if (!session.secret) throw new Error("Bot session creation returned no secret.");
    s = { secret: session.secret, sessionId: session.$id ?? "" };
    ctx.cache.set(key, s);
  }
  return s.secret;
}
async function cleanupSessions(ctx: BotSessionCtx) {
  for (const [username, s] of ctx.cache) {
    const bot = ctx.byUsername.get(username);
    if (bot && s.sessionId) await usersAdmin.deleteSession(bot.$id, s.sessionId).catch(() => undefined);
  }
  ctx.cache.clear();
}
async function botApi(ctx: BotSessionCtx, bot: Users, path: string, body: unknown): Promise<{ id?: string }> {
  const secret = await secretFor(ctx, bot);
  const res = await fetch(`${ctx.origin}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie: `ustedev_session=${secret}` },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
  if (!res.ok) throw new Error(data.error || `${path} failed (${res.status}).`);
  return data;
}
function makeCtx(origin: string, bots: Users[]): BotSessionCtx {
  return { origin, byUsername: new Map(bots.map((b) => [b.username.toLowerCase(), b])), cache: new Map() };
}

/* ---------------- topic helpers ---------------- */

function templateTopicsForTitle(title: string): string[] {
  for (const p of BOT_PERSONAS) {
    const tpl = p.posts.find((x) => x.title === title);
    if (tpl) return tpl.topics;
  }
  return [];
}

export function topicsOfPost(post: Posts): string[] {
  const fromTpl = templateTopicsForTitle(post.title ?? "");
  if (fromTpl.length) return fromTpl;
  return inferTopics(`${post.title ?? ""} ${post.body ?? ""}`);
}
export function topicsOfSecret(secret: Secrets): string[] {
  return inferTopics(secret.body ?? "");
}

/** Topics that describe the actual subject — a match must land on one of these when the target has any. */
export const SPECIFIC_TOPICS = new Set([
  "hackathon", "looking-to-join", "fintech", "collab", "fyp", "dumsor", "registry",
  "grading", "shuttle", "hostel", "exam-prep", "group-projects", "security",
  "freelance", "mobile", "gaming", "data", "ai", "lab",
]);

/**
 * Strict comment eligibility (the @nana_ui-on-a-hackathon-post fix):
 * 1. every topic on the template must be inside the persona's allowed scope;
 * 2. template and target must share a topic;
 * 3. if the target has specific topics, the shared topic must be specific —
 *    a vague keyword hit (e.g. "frontend" in a hackathon post) is not enough
 *    for a design-colours rant to pass.
 */
export function templateMatches(tpl: BotTextTemplate, targetTopics: string[], allowedTopics: string[]): boolean {
  if (!tpl.topics?.length) return false;
  if (!tpl.topics.every((t) => allowedTopics.includes(t))) return false;
  const shared = tpl.topics.filter((t) => targetTopics.includes(t));
  if (!shared.length) return false;
  const specific = targetTopics.filter((t) => SPECIFIC_TOPICS.has(t));
  if (specific.length && !shared.some((t) => specific.includes(t))) return false;
  return true;
}

function matchingTemplate<T extends BotTextTemplate>(templates: T[], targetTopics: string[], allowedTopics: string[]): T | null {
  return choice(templates.filter((t) => templateMatches(t, targetTopics, allowedTopics)));
}

/** Community gate: lurker (allowedCommunities=null) may go anywhere; everyone else only their listed communities. Global posts (no community) only pass for the lurker. */
export function canUseCommunity(persona: BotPersona, communitySlug: string | null | undefined): boolean {
  if (persona.allowedCommunities === null) return true;
  return !!communitySlug && persona.allowedCommunities.includes(communitySlug);
}

async function communitySlugForPost(post: Posts): Promise<string> {
  if (!post.community_id) return "";
  const comms = (await listCommunities(100)).rows;
  return comms.find((c) => c.$id === post.community_id)?.slug ?? "";
}

function fillPlaceholders(body: string, vars: { title?: string; excerpt?: string }): string {
  let out = body;
  if (vars.title) out = out.replaceAll("{title}", vars.title);
  if (vars.excerpt) out = out.replaceAll("{excerpt}", vars.excerpt);
  return out;
}
function excerptOf(text: string, words = 7): string {
  return text.trim().split(/\s+/).slice(0, words).join(" ").replace(/[“”"]/g, "");
}

/* ---------------- scheduled payloads ---------------- */

type BotPayload =
  | { kind: "post"; seedKey: string; postIndex: number }
  | { kind: "secret"; seedKey: string; secretIndex: number }
  | { kind: "comment"; seedKey: string; targetSeedKey: string; templateKind: "comments" | "secretReplies"; templateIndex: number }
  | { kind: "comment_reply"; seedKey: string; targetSeedKey: string; templateIndex: number; parentAuthorUsername: string; parentCommentBody: string };

function parsePayload(raw: string | undefined): BotPayload | null {
  try { return JSON.parse(raw ?? "{}") as BotPayload; } catch { return null; }
}

async function resolveSeedTargetId(payload: { targetSeedKey: string }): Promise<{ targetId: string; targetType: "post" | "secret" } | null> {
  // seedKey format: seed:{username}:{kind}:{index}
  const parts = payload.targetSeedKey.split(":");
  const [, username, kind, idxRaw] = parts;
  const idx = Number(idxRaw);
  const persona = personaForUsername(username ?? "");
  if (!persona) return null;
  if (kind === "post") {
    const tpl = persona.posts[idx];
    if (!tpl) return null;
    const log = await findBotLog(personaBotId(username), "seed_post", tpl.title).catch(() => null)
      ?? await findBotLog(personaBotId(username), "post", tpl.title).catch(() => null);
    return log?.target_id ? { targetId: log.target_id, targetType: "post" } : null;
  }
  const tpl = persona.secrets[idx];
  if (!tpl) return null;
  const log = await findBotLog(personaBotId(username), "seed_secret", tpl.body).catch(() => null)
    ?? await findBotLog(personaBotId(username), "secret", tpl.body).catch(() => null);
  return log?.target_id ? { targetId: log.target_id, targetType: "secret" } : null;
}
// Bot id lookup filled per-run via module-level cache (usernames are stable).
const botIdCache = new Map<string, string>();
function personaBotId(username: string): string {
  return botIdCache.get(username.toLowerCase()) ?? "";
}
function primeBotIds(bots: Users[]) {
  botIdCache.clear();
  for (const b of bots) botIdCache.set(b.username.toLowerCase(), b.$id);
}

async function executePayload(
  ctx: BotSessionCtx,
  bot: Users,
  persona: BotPersona,
  payload: BotPayload,
  logAction: string,
): Promise<{ done: true; label: string } | { done: false; abstained: string }> {
  if (payload.kind === "post") {
    const tpl = persona.posts[payload.postIndex];
    if (!tpl) return { done: false, abstained: "template missing" };
    const r = await botApi(ctx, bot, "/api/posts", {
      type: tpl.type, title: tpl.title, body: tpl.body, community_slug: tpl.community_slug,
      is_anonymous: false, poll_options: tpl.poll_options ?? [],
      // (scheduled/seed execution always carries the template's home community)
      tech_stack: tpl.tech_stack ?? [], repo_url: tpl.repo_url ?? "", live_url: "", link_url: "",
      looking_for: tpl.looking_for ?? "", collab_intent: tpl.looking_for ? "seeking_teammates" : "none",
      is_open_to_collab: !!tpl.looking_for,
      status: tpl.type === "project" ? (tpl.status ?? "in_progress") : null, attachment_ids: [],
    });
    await logBotAction(bot, logAction, "post", r.id ?? "", tpl.title);
    return { done: true, label: `@${bot.username} ${tpl.type}: ${tpl.title}` };
  }

  if (payload.kind === "secret") {
    const tpl = persona.secrets[payload.secretIndex];
    if (!tpl) return { done: false, abstained: "template missing" };
    const r = await botApi(ctx, bot, "/api/secrets", { body: tpl.body });
    await logBotAction(bot, logAction, "secret", r.id ?? "", tpl.body);
    return { done: true, label: `@${bot.username} secret: ${tpl.body.slice(0, 60)}…` };
  }

  // comment / comment_reply need a resolved target
  const resolved = await resolveSeedTargetId(payload);
  if (!resolved) return { done: false, abstained: "target not found (seed post not created yet)" };
  const { targetId, targetType } = resolved;

  if (payload.kind === "comment") {
    const targetTopics = targetType === "post"
      ? topicsOfPost((await getPost(targetId)) ?? ({ $id: targetId } as Posts))
      : topicsOfSecret((await getSecret(targetId)) ?? ({ $id: targetId } as Secrets));
    if (targetType === "post") {
      const slug = await communitySlugForPost((await getPost(targetId)) ?? ({ $id: targetId } as Posts));
      if (!canUseCommunity(persona, slug)) {
        return { done: false, abstained: `community mismatch (c/${slug || "global"} not in allowed list)` };
      }
    }
    const pool = payload.templateKind === "comments" ? persona.comments : persona.secretReplies;
    const tpl = pool[payload.templateIndex];
    if (!tpl || !templateMatches(tpl, targetTopics, persona.allowedTopics)) {
      return { done: false, abstained: `no topic match (${(tpl?.topics ?? []).join(",")} vs ${targetTopics.join(",")})` };
    }
    const body = fillPlaceholders(tpl.body, {});
    const r = await botApi(ctx, bot, "/api/comments", { target_id: targetId, target_type: targetType, body, parent_id: "" });
    await logBotAction(bot, logAction, targetType, targetId, body);
    void r;
    return { done: true, label: `@${bot.username} commented (${targetType}): ${body.slice(0, 60)}…` };
  }

  // comment_reply (1 level nested, addresses the parent comment)
  const comments = (await listComments("post", targetId)).rows;
  const parentAuthor = ctx.byUsername.get(payload.parentAuthorUsername.toLowerCase());
  const parent = comments.find((c) => c.author_id === parentAuthor?.$id && c.body === payload.parentCommentBody);
  if (!parent) return { done: false, abstained: "parent comment not found" };
  const post = await getPost(targetId);
  if (post && !canUseCommunity(persona, await communitySlugForPost(post))) {
    return { done: false, abstained: "community mismatch for reply" };
  }
  const targetTopics = post ? topicsOfPost(post) : inferTopics(parent.body ?? "");
  const tpl = persona.commentReplies[payload.templateIndex];
  if (!tpl || !templateMatches(tpl, targetTopics, persona.allowedTopics)) {
    return { done: false, abstained: "no topic match for reply" };
  }
  const body = fillPlaceholders(tpl.body, { title: post?.title, excerpt: excerptOf(parent.body ?? "") });
  await botApi(ctx, bot, "/api/comments", { target_id: targetId, target_type: "post", body, parent_id: parent.$id });
  await logBotAction(bot, logAction, "post", targetId, body);
  return { done: true, label: `@${bot.username} replied to @${payload.parentAuthorUsername}: ${body.slice(0, 60)}…` };
}

async function processDueSchedule(ctx: BotSessionCtx, bots: Users[], actions: string[]) {
  const nowIso = new Date().toISOString();
  const due = (await listDueBotSchedule(nowIso, 20)).rows;
  for (const row of due) {
    const bot = ctx.byUsername.get(String(row.bot_username ?? "").toLowerCase());
    const persona = bot ? personaForUsername(bot.username) : null;
    const payload = parsePayload(row.payload);
    if (!bot || !persona || !payload) {
      await tables.botSchedule.update(row.$id, { status: "failed" } as never).catch(() => undefined);
      continue;
    }
    if (bot.bot_paused) {
      const later = new Date(Date.now() + 8 * 3600000).toISOString();
      await tables.botSchedule.update(row.$id, { due_at: later } as never).catch(() => undefined);
      actions.push(`deferred @${bot.username} ${row.action} (bot paused)`);
      continue;
    }
    const category = categorize(String(row.action ?? ""));
    if (category) {
      const counts = await getDailyCounts(bot.$id);
      if (counts[category] >= LIMITS[category]) {
        const later = new Date(Date.now() + 8 * 3600000).toISOString();
        await tables.botSchedule.update(row.$id, { due_at: later } as never).catch(() => undefined);
        actions.push(`deferred @${bot.username} ${row.action} (daily ${category} limit)`);
        continue;
      }
    }
    try {
      const result = await executePayload(ctx, bot, persona, payload, String(row.action ?? "post"));
      if (result.done) {
        actions.push(result.label);
      } else {
        actions.push(`abstained @${bot.username}: ${result.abstained}`);
        if (category === "comments") {
          await logBotAction(bot, "abstained", "", "", result.abstained).catch(() => undefined);
        }
      }
      await tables.botSchedule.update(row.$id, { status: "done" } as never).catch(() => undefined);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`[bots] scheduled @${bot.username} failed:`, msg);
      await tables.botSchedule.update(row.$id, { status: "failed" } as never).catch(() => undefined);
      await logBotAction(bot, "error", "", "", msg).catch(() => undefined);
      actions.push(`error: @${bot.username} scheduled — ${msg}`);
    }
  }
  void bots;
}

/* ---------------- opportunistic tick ---------------- */

interface TickSummary { paused: boolean; postsPaused: boolean; likesPaused: boolean; commentPaused: boolean; actions: string[] }

export async function runBotTick(opts: { origin: string; dryRun?: boolean }): Promise<TickSummary> {
  const { origin, dryRun = false } = opts;
  const actions: string[] = [];
  // Per-system switches: comment bots ignore the legacy global pause and
  // always run unless their own switch is off; post/like bots honor both.
  const pauses = await getBotSystemPauses();
  const allPaused = pauses.postsPaused && pauses.likesPaused && pauses.commentPaused;

  const bots = (await listBotUsers()).rows;
  if (bots.length === 0) return { paused: allPaused, ...pauses, actions };
  primeBotIds(bots);
  const ctx = makeCtx(origin, bots);
  const botIds = new Set(bots.map((b) => b.$id));
  const rawSecrets = isRawSecretsTime(new Date());

  try {
    if (!dryRun && !pauses.postsPaused) await processDueSchedule(ctx, bots, actions);

    // Ambient social proof: like-only bots push scores toward realistic,
    // age-capped targets. Gated by the like-bots switch.
    if (!pauses.likesPaused) {
      const { runLikeDrip } = await import("./likes");
      const likeActions = await runLikeDrip({ dryRun }).catch((e) => { console.error("[bots] like drip failed:", e); return [] as string[]; });
      actions.push(...likeActions);
    }

    // Comment-only bots: LLM-written comments on posts 1h-2d old (never post, never vote).
    // Always attempted here; runCommentBots honors its own pause switch.
    {
      const { runCommentBots, runCommentConversations } = await import("./commentBots");
      const commentActions = await runCommentBots({ dryRun }).catch((e) => { console.error("[bots] comment bots failed:", e); return [] as string[]; });
      actions.push(...commentActions);
      // Back-and-forth replies (also driven by the faster /api/bots/converse cron).
      const converseActions = await runCommentConversations({ dryRun }).catch((e) => { console.error("[bots] conversations failed:", e); return [] as string[]; });
      actions.push(...converseActions);
    }

    // Weekly anchor threads: Friday Ship / Sunday Roast, once per week per anchor.
    if (!dryRun && !pauses.postsPaused) {
      const now = new Date();
      for (const anchor of WEEKLY_ANCHORS) {
        if (now.getUTCDay() !== anchor.day) continue;
        const bot = ctx.byUsername.get(anchor.username);
        if (!bot || bot.bot_paused) continue;
        const weekStart = new Date(now);
        weekStart.setUTCHours(0, 0, 0, 0);
        weekStart.setUTCDate(weekStart.getUTCDate() - ((now.getUTCDay() + 6) % 7));
        const weekLogs = (await listBotLogsSince(bot.$id, weekStart.toISOString(), 100)).rows;
        if (weekLogs.some((l) => String(l.detail ?? "").includes(anchor.title))) continue;
        try {
          const r = await botApi(ctx, bot, "/api/posts", {
            type: "discussion", title: anchor.title, body: anchor.body,
            is_anonymous: false, poll_options: [],
            community_slug: anchor.community_slug, tech_stack: [], repo_url: "", live_url: "", link_url: "",
            looking_for: "", collab_intent: "none", compensation: "learning", is_open_to_collab: false,
            status: null, attachment_ids: [],
          });
          await logBotAction(bot, "post", "post", r.id ?? "", anchor.title);
          actions.push(`weekly anchor @${bot.username}: ${anchor.title}`);
        } catch (err) {
          console.error(`[bots] anchor @${bot.username} failed:`, err);
        }
      }
    }

    const [postsRes, secretsRes, commsRes] = await Promise.all([listPosts({ limit: 30 }), listSecrets(20), listCommunities(100)]);
    const recentPosts = postsRes.rows;
    const recentSecrets = secretsRes.rows;
    const commSlugById = new Map(commsRes.rows.map((c) => [c.$id, c.slug]));
    const slugOfPost = (p: Posts) => (p.community_id ? commSlugById.get(p.community_id) ?? "" : "");

    for (const bot of shuffle(bots)) {
      if (pauses.postsPaused) break; // ambient post/comment/vote engine gated by post-bots switch
      const persona = personaForUsername(bot.username);
      if (!persona || bot.bot_paused) continue;
      const factor = activityFactor(bot.username, new Date());
      try {
        const counts = await getDailyCounts(bot.$id);
        const liveCounts: DailyCounts = { ...counts };
        const allLogs = dryRun ? [] : (await listAllBotLogs(bot.$id, 200)).rows;
        const usedDetails = allLogs.map((l) => String(l.detail ?? ""));
        const commentedTargets = new Set(allLogs.filter((l) => categorize(String(l.action ?? "")) === "comments").map((l) => String(l.target_id ?? "")));
        const votedTargets = new Set(allLogs.filter((l) => categorize(String(l.action ?? "")) === "votes").map((l) => String(l.target_id ?? "")));

        /* --- post / secret (fairness: bots that haven't posted in longest get boosted) --- */
        const postLogTimes = allLogs.filter((l) => categorize(String(l.action ?? "")) === "posts").map((l) => new Date(l.$createdAt).getTime());
        const daysSincePost = postLogTimes.length ? (Date.now() - Math.max(...postLogTimes)) / DAY_MS : Infinity;
        const fairnessBoost = postLogTimes.length === 0 ? 0.5 : Math.min(0.45, daysSincePost * 0.15);
        const postChance = Math.min(0.9, persona.postProbability * factor + fairnessBoost * (factor >= 1 ? 1 : 0.6));
        if (liveCounts.posts < LIMITS.posts && rnd() < postChance) {
          const asSecret = rawSecrets || rnd() < persona.secretProbability;
          if (asSecret) {
            const pool = persona.secrets.filter((s) => !usedDetails.some((d) => d.includes(s.body.slice(0, 40))));
            const tpl = choice(pool.length ? pool : persona.secrets);
            if (tpl) {
              const label = `@${bot.username} secret: ${tpl.body.slice(0, 60)}…`;
              if (dryRun) actions.push(`[dry-run] ${label}`);
              else {
                const r = await botApi(ctx, bot, "/api/secrets", { body: tpl.body });
                await logBotAction(bot, "secret", "secret", r.id ?? "", tpl.body);
                actions.push(label);
              }
              liveCounts.posts++;
            }
          } else {
            const wantProject = rnd() < persona.projectProbability;
            const pool = persona.posts.filter(
              (p) => (wantProject ? p.type === "project" : p.type !== "project") && canUseCommunity(persona, p.community_slug) && !usedDetails.some((d) => d.includes(p.title)),
            );
            const fallback = persona.posts.filter((p) => (wantProject ? p.type === "project" : p.type !== "project") && canUseCommunity(persona, p.community_slug));
            const tpl = choice(pool.length ? pool : fallback);
            if (tpl) {
              const label = `@${bot.username} ${tpl.type} post: ${tpl.title}`;
              if (dryRun) actions.push(`[dry-run] ${label}`);
              else {
                const r = await botApi(ctx, bot, "/api/posts", {
                  type: tpl.type, title: tpl.title, body: tpl.body, community_slug: tpl.community_slug,
                  is_anonymous: false, poll_options: tpl.poll_options ?? [],
                  tech_stack: tpl.tech_stack ?? [], repo_url: tpl.repo_url ?? "", live_url: "", link_url: "",
                  looking_for: tpl.looking_for ?? "", collab_intent: tpl.looking_for ? "seeking_teammates" : "none",
                  is_open_to_collab: !!tpl.looking_for,
                  status: tpl.type === "project" ? (tpl.status ?? "in_progress") : null, attachment_ids: [],
                });
                await logBotAction(bot, "post", "post", r.id ?? "", tpl.title);
                recentPosts.unshift({ $id: r.id ?? "", author_id: bot.$id, title: tpl.title, body: tpl.body } as Posts);
                actions.push(label);
              }
              liveCounts.posts++;
            }
          }
        }

        /* --- comments / replies (topic match required, else abstain) --- */
        if (!rawSecrets) {
          for (let slot = 0; slot < 2 && liveCounts.comments < LIMITS.comments; slot++) {
            if (rnd() >= (slot === 0 ? 0.65 : 0.35) * Math.max(factor, 0.2)) break;

            // 35%: reply to a secret (anonymous, relatable)
            if (rnd() < 0.35) {
              const candidates = shuffle(recentSecrets.filter((s) => s.author_id !== bot.$id && !commentedTargets.has(s.$id)));
              let acted = false;
              for (const target of candidates.slice(0, 8)) {
                const topics = topicsOfSecret(target);
                const tpl = matchingTemplate(persona.secretReplies, topics, persona.allowedTopics);
                if (!tpl) continue;
                const label = `@${bot.username} replied to a secret (${topics.join(",")}): ${tpl.body.slice(0, 50)}…`;
                if (dryRun) actions.push(`[dry-run] ${label}`);
                else {
                  await botApi(ctx, bot, "/api/comments", { target_id: target.$id, target_type: "secret", body: tpl.body, parent_id: "" });
                  await logBotAction(bot, "secret_reply", "secret", target.$id, tpl.body);
                  actions.push(label);
                }
                commentedTargets.add(target.$id);
                liveCounts.comments++;
                acted = true;
                break;
              }
              if (!acted) {
                const detail = "abstained: no topic-matched secret reply";
                actions.push(`abstained @${bot.username}: ${detail}`);
                if (!dryRun) await logBotAction(bot, "abstained", "secret", "", detail);
              }
              continue;
            }

            // 30% of post comments: reply to another bot's top-level comment
            if (rnd() < 0.3) {
              const candidates = shuffle(recentPosts.filter((p) => p.author_id !== bot.$id && !commentedTargets.has(p.$id) && canUseCommunity(persona, slugOfPost(p)))).slice(0, 5);
              let acted = false;
              for (const target of candidates) {
                const postTopics = topicsOfPost(target);
                const comments = (await listComments("post", target.$id)).rows
                  .filter((c) => !c.parent_id && c.author_id !== bot.$id && botIds.has(c.author_id ?? ""));
                const parent = choice(comments);
                if (!parent) continue;
                const parentTopics = [...new Set([...inferTopics(parent.body ?? ""), ...postTopics])];
                const tpl = matchingTemplate(persona.commentReplies, parentTopics, persona.allowedTopics);
                if (!tpl) continue;
                const body = fillPlaceholders(tpl.body, { title: target.title, excerpt: excerptOf(parent.body ?? "") });
                const parentAuthor = bots.find((b) => b.$id === parent.author_id);
                const label = `@${bot.username} replied to @${parentAuthor?.username ?? "a bot"}: ${body.slice(0, 50)}…`;
                if (dryRun) actions.push(`[dry-run] ${label}`);
                else {
                  await botApi(ctx, bot, "/api/comments", { target_id: target.$id, target_type: "post", body, parent_id: parent.$id });
                  await logBotAction(bot, "comment_reply", "post", target.$id, body);
                  actions.push(label);
                }
                liveCounts.comments++;
                acted = true;
                break;
              }
              if (!acted) {
                const detail = "abstained: no topic-matched comment to reply to";
                actions.push(`abstained @${bot.username}: ${detail}`);
                if (!dryRun) await logBotAction(bot, "abstained", "post", "", detail);
              }
              continue;
            }

            // normal post comment
            const candidates = shuffle(recentPosts.filter((p) => p.author_id !== bot.$id && !commentedTargets.has(p.$id) && canUseCommunity(persona, slugOfPost(p))));
            let acted = false;
            for (const target of candidates.slice(0, 8)) {
              const topics = topicsOfPost(target);
              const tpl = matchingTemplate(persona.comments, topics, persona.allowedTopics);
              if (!tpl) continue;
              const body = fillPlaceholders(tpl.body, { title: target.title });
              const label = `@${bot.username} commented on "${target.title}" (${topics.join(",")}): ${body.slice(0, 50)}…`;
              if (dryRun) actions.push(`[dry-run] ${label}`);
              else {
                await botApi(ctx, bot, "/api/comments", { target_id: target.$id, target_type: "post", body, parent_id: "" });
                await logBotAction(bot, "comment", "post", target.$id, `${body} — on: ${target.title}`);
                actions.push(label);
              }
              commentedTargets.add(target.$id);
              liveCounts.comments++;
              acted = true;
              break;
            }
            if (!acted) {
              const detail = "abstained: no topic-matched post";
              actions.push(`abstained @${bot.username}: ${detail}`);
              if (!dryRun) await logBotAction(bot, "abstained", "post", "", detail);
            }
          }

          /* --- upvotes (topic-matched, max 3/day) --- */
          if (liveCounts.votes < LIMITS.votes && rnd() < 0.45 * Math.max(factor, 0.2)) {
            const candidates = shuffle(recentPosts.filter((p) => p.author_id !== bot.$id && !votedTargets.has(p.$id)));
            for (const target of candidates.slice(0, 8)) {
              const topics = topicsOfPost(target);
              const shared = topics.filter((t) => persona.allowedTopics.includes(t));
              if (!shared.length) continue;
              const specific = topics.filter((t) => SPECIFIC_TOPICS.has(t));
              if (specific.length && !shared.some((t) => specific.includes(t))) continue;
              const label = `@${bot.username} upvoted "${target.title}" (${topics.join(",")})`;
              if (dryRun) actions.push(`[dry-run] ${label}`);
              else {
                await botApi(ctx, bot, "/api/votes", { target_id: target.$id, target_type: "post", value: 1, allow_downvote: true });
                await logBotAction(bot, "vote", "post", target.$id, target.title ?? "");
                actions.push(label);
              }
              votedTargets.add(target.$id);
              liveCounts.votes++;
              break;
            }
          }

          /* --- tasks: finish a claimed task, claim an open one, or post a need on own post (max 1/day) --- */
          {
            // Finish work claimed 12h+ ago.
            if (!dryRun) {
              const claimed = (await listTasksClaimedBy(bot.$id)).rows;
              const finishable = claimed.filter((t) => Date.now() - new Date(t.$updatedAt ?? t.$createdAt).getTime() > 12 * 3600000);
              const toFinish = choice(finishable);
              if (toFinish && rnd() < 0.4) {
                try {
                  const secret = await secretFor(ctx, bot);
                  const res = await fetch(`${origin}/api/collab-tasks`, {
                    method: "PATCH",
                    headers: { "content-type": "application/json", cookie: `ustedev_session=${secret}` },
                    body: JSON.stringify({ task_id: toFinish.$id, action: "done" }),
                  });
                  if (res.ok) {
                    await logBotAction(bot, "task_done", "post", toFinish.post_id ?? "", toFinish.title ?? "");
                    actions.push(`@${bot.username} marked done: "${toFinish.title}"`);
                    liveCounts.tasks++;
                  }
                } catch { /* best-effort */ }
              }
            } else {
              const claimed = (await listTasksClaimedBy(bot.$id).catch(() => ({ rows: [] as never[] }))).rows;
              if (claimed.length && rnd() < 0.4) actions.push(`[dry-run] @${bot.username} would mark a claimed task done`);
            }

            // Claim an open task whose post community + topics match this persona.
            if (liveCounts.tasks < LIMITS.tasks && rnd() < 0.45 * Math.max(factor, 0.25)) {
              const attemptedTaskIds = new Set(allLogs.filter((l) => String(l.action ?? "") === "task_claim").map((l) => String(l.target_id ?? "")));
              const openTasks = (await listOpenTasks(30)).rows;
              for (const task of shuffle(openTasks).slice(0, 10)) {
                if (attemptedTaskIds.has(task.$id)) continue;
                const post = await getPost(task.post_id ?? "");
                if (!post || post.is_removed || post.author_id === bot.$id) continue;
                if (!canUseCommunity(persona, slugOfPost(post))) continue;
                const combinedTopics = [...new Set([...topicsOfPost(post), ...inferTopics(task.title ?? "")])];
                const sharedTopics = combinedTopics.filter((t) => persona.allowedTopics.includes(t));
                if (!sharedTopics.length) continue;
                const specificTopics = combinedTopics.filter((t) => SPECIFIC_TOPICS.has(t));
                if (specificTopics.length && !sharedTopics.some((t) => specificTopics.includes(t))) continue;
                const label = `@${bot.username} claimed task "${task.title}" on "${post.title}" (c/${slugOfPost(post)})`;
                if (dryRun) {
                  actions.push(`[dry-run] ${label}`);
                } else {
                  await botApi(ctx, bot, "/api/collab-tasks", { task_id: task.$id });
                  await logBotAction(bot, "task_claim", "post", task.$id, `${task.title} — on: ${post.title}`);
                  actions.push(label);
                }
                liveCounts.tasks++;
                break;
              }
            }

            // Post a need on one of my own recent posts (own daily budget, separate from claiming).
            if (liveCounts.taskCreates < LIMITS.taskCreates && rnd() < 0.3 * Math.max(factor, 0.25)) {
              const ideas = (TASK_IDEAS[persona.key] ?? []).filter((idea) => !usedDetails.some((d) => d.includes(idea.slice(0, 40))));
              const ownPosts = (await listPosts({ authorId: bot.$id, limit: 5 })).rows;
              for (const ownPost of shuffle(ownPosts)) {
                const existing = (await listCollabTasks(ownPost.$id)).rows;
                if (existing.length >= 3) continue;
                const idea = choice(ideas.filter((x) => !existing.some((t) => t.title === x)));
                if (!idea) continue;
                const label = `@${bot.username} added task "${idea}" to "${ownPost.title}"`;
                if (dryRun) {
                  actions.push(`[dry-run] ${label}`);
                } else {
                  await botApi(ctx, bot, "/api/collab-tasks", { post_id: ownPost.$id, title: idea });
                  await logBotAction(bot, "task_create", "post", ownPost.$id, idea);
                  actions.push(label);
                }
                liveCounts.taskCreates++;
                break;
              }
            }
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error(`[bots] @${bot.username} failed:`, msg);
        if (!dryRun) await logBotAction(bot, "error", "", "", msg);
        actions.push(`error: @${bot.username} — ${msg}`);
      }
    }
  } finally {
    await cleanupSessions(ctx);
  }

  return { paused: allPaused, ...pauses, actions };
}

/* ---------------- seed (staggered via bot_schedule) ---------------- */

function seedItems(): Array<{ username: string; kind: "post" | "secret"; index: number; seedKey: string }> {
  const items: Array<{ username: string; kind: "post" | "secret"; index: number; seedKey: string }> = [];
  const SECRET_LEANING = new Set(["tundelurks", "amabuilds", "akosua_dev"]);
  for (const p of BOT_PERSONAS) {
    items.push({ username: p.username, kind: "post", index: 0, seedKey: `seed:${p.username}:post:0` });
    if (SECRET_LEANING.has(p.username)) {
      items.push({ username: p.username, kind: "secret", index: 0, seedKey: `seed:${p.username}:secret:0` });
    }
  }
  // A few second-wave items for the originals + a couple of new voices.
  items.push(
    { username: "codekwame", kind: "post", index: 1, seedKey: "seed:codekwame:post:1" },
    { username: "codekwame", kind: "secret", index: 0, seedKey: "seed:codekwame:secret:0" },
    { username: "tundelurks", kind: "secret", index: 1, seedKey: "seed:tundelurks:secret:1" },
    { username: "yaw_codes", kind: "post", index: 1, seedKey: "seed:yaw_codes:post:1" },
  );
  return items;
}

const SEED_IMMEDIATE = new Set(["ustedev_team"]);

export async function runBotSeed(origin: string): Promise<{ skipped: boolean; actions: string[] }> {
  await ensureBotSettings();
  const bots = (await listBotUsers()).rows;
  primeBotIds(bots);
  const ctx = makeCtx(origin, bots);
  const actions: string[] = [];
  const byUsername = ctx.byUsername;

  try {
    const existingSchedule = (await listBotScheduleAll(500)).rows;
    const scheduledKeys = new Set(existingSchedule.map((r) => String(parsePayload(r.payload)?.seedKey ?? "")));
    const existingLogs = (await listRecentBotLogs(500)).rows;

    const isApplied = (item: { username: string; kind: "post" | "secret"; index: number }) => {
      const persona = personaForUsername(item.username);
      if (!persona) return true;
      const detail = item.kind === "post" ? persona.posts[item.index]?.title : persona.secrets[item.index]?.body;
      if (!detail) return true;
      return existingLogs.some((l) => String(l.detail ?? "") === detail || String(l.detail ?? "").startsWith(detail.slice(0, 60)));
    };

    const items = seedItems();
    interface PlannedItem { username: string; kind: "post" | "secret"; index: number; seedKey: string; due: Date; topics: string[]; titleOrBody: string; communitySlug: string }
    const planned: PlannedItem[] = [];
    const now = new Date();

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const persona = personaForUsername(item.username);
      if (!persona || !byUsername.has(item.username)) continue;
      if (isApplied(item) || scheduledKeys.has(item.seedKey)) continue;
      const tpl = item.kind === "post" ? persona.posts[item.index] : persona.secrets[item.index];
      if (!tpl) continue;
      const immediate = SEED_IMMEDIATE.has(item.username) && item.seedKey.endsWith(":0");
      const due = immediate ? new Date(now) : nextWindowDue(item.username, new Date(now.getTime() + i * 2 * 3600000));
      planned.push({
        username: item.username, kind: item.kind, index: item.index, seedKey: item.seedKey, due,
        topics: item.kind === "post" ? (persona.posts[item.index]?.topics ?? []) : (persona.secrets[item.index]?.topics ?? []),
        titleOrBody: item.kind === "post" ? (persona.posts[item.index]?.title ?? "") : (persona.secrets[item.index]?.body ?? ""),
        communitySlug: item.kind === "post" ? (persona.posts[item.index]?.community_slug ?? "") : "",
      });
    }

    // Execute or schedule each planned content item.
    for (const item of planned) {
      const bot = byUsername.get(item.username)!;
      const persona = personaForUsername(item.username)!;
      const payload: BotPayload = item.kind === "post"
        ? { kind: "post", seedKey: item.seedKey, postIndex: item.index }
        : { kind: "secret", seedKey: item.seedKey, secretIndex: item.index };
      const logAction = item.kind === "post" ? "seed_post" : "seed_secret";
      if (item.due.getTime() <= Date.now()) {
        const r = await executePayload(ctx, bot, persona, payload, logAction);
        actions.push(r.done ? r.label : `seed abstained @${item.username}: ${r.abstained}`);
      } else {
        await tables.botSchedule.create({
          bot_user_id: bot.$id, bot_username: bot.username, action: logAction,
          payload: JSON.stringify(payload), due_at: item.due.toISOString(), status: "pending",
        } as never);
        actions.push(`scheduled ${logAction} @${item.username} due ${item.due.toISOString()}: ${item.titleOrBody.slice(0, 50)}`);
      }
    }

    // Schedule cross-bot comments 1–6h after their parent posts (never instant).
    const postItems = planned.filter((p) => p.kind === "post");
    const secretItems = planned.filter((p) => p.kind === "secret");
    const scheduledCommentFor = new Map<string, string>(); // postSeedKey -> comment body (for nested replies)

    for (let i = 0; i < postItems.length; i++) {
      const target = postItems[i];
      const others = BOT_PERSONAS.filter((p) => p.username !== target.username);
      // Rotate starting point each time, but only pick commenters whose allowed communities include the target's home community.
      let commenterPersona: (typeof others)[number] | undefined;
      let tplIndex = -1;
      for (let k = 0; k < others.length; k++) {
        const candidate = others[(i * 3 + 1 + k) % others.length];
        if (!canUseCommunity(candidate, target.communitySlug)) continue;
        const idx = candidate.comments.findIndex((c) => templateMatches(c, target.topics, candidate.allowedTopics));
        if (idx >= 0) { commenterPersona = candidate; tplIndex = idx; break; }
      }
      if (!commenterPersona || tplIndex < 0) continue;
      const commenter = byUsername.get(commenterPersona.username);
      if (!commenter) continue;
      const seedKey = `seed:comment:${target.seedKey}:${commenterPersona.username}`;
      if (scheduledKeys.has(seedKey)) continue;
      const due = new Date(target.due.getTime() + (1 + (i % 5)) * 3600000 + Math.floor(rnd() * 3600000));
      const payload: BotPayload = { kind: "comment", seedKey, targetSeedKey: target.seedKey, templateKind: "comments", templateIndex: tplIndex };
      await tables.botSchedule.create({
        bot_user_id: commenter.$id, bot_username: commenter.username, action: "seed_comment",
        payload: JSON.stringify(payload), due_at: due.toISOString(), status: "pending",
      } as never);
      scheduledCommentFor.set(target.seedKey, commenterPersona.comments[tplIndex].body);
      actions.push(`scheduled seed_comment @${commenterPersona.username} due ${due.toISOString()} on "${target.titleOrBody}"`);
    }

    for (let i = 0; i < secretItems.length; i++) {
      const target = secretItems[i];
      const others = BOT_PERSONAS.filter((p) => p.username !== target.username);
      const replierPersona = others[(i * 5 + 2) % others.length];
      const tplIndex = replierPersona.secretReplies.findIndex((c) => templateMatches(c, target.topics, replierPersona.allowedTopics));
      if (tplIndex < 0) continue;
      const replier = byUsername.get(replierPersona.username);
      if (!replier) continue;
      const seedKey = `seed:secret-reply:${target.seedKey}:${replierPersona.username}`;
      if (scheduledKeys.has(seedKey)) continue;
      const due = new Date(target.due.getTime() + (2 + (i % 4)) * 3600000);
      const payload: BotPayload = { kind: "comment", seedKey, targetSeedKey: target.seedKey, templateKind: "secretReplies", templateIndex: tplIndex };
      await tables.botSchedule.create({
        bot_user_id: replier.$id, bot_username: replier.username, action: "seed_secret_reply",
        payload: JSON.stringify(payload), due_at: due.toISOString(), status: "pending",
      } as never);
      actions.push(`scheduled seed_secret_reply @${replierPersona.username} due ${due.toISOString()}`);
    }

    // A few nested replies (1 level) on the scheduled comments.
    let nested = 0;
    for (const [postSeedKey, parentBody] of scheduledCommentFor) {
      if (nested >= 3) break;
      const parentPersona = BOT_PERSONAS.find((p) => p.comments.some((c) => c.body === parentBody));
      const postItem = postItems.find((p) => p.seedKey === postSeedKey);
      if (!parentPersona || !postItem) continue;
      const replierPersona = BOT_PERSONAS.find(
        (p) => p.username !== parentPersona.username && p.username !== postItem.username
          && canUseCommunity(p, postItem.communitySlug)
          && p.commentReplies.some((c) => templateMatches(c, postItem.topics, p.allowedTopics)),
      );
      if (!replierPersona) continue;
      const tplIndex = replierPersona.commentReplies.findIndex((c) => templateMatches(c, postItem.topics, replierPersona.allowedTopics));
      const replier = byUsername.get(replierPersona.username);
      if (!replier) continue;
      const seedKey = `seed:nested:${postSeedKey}:${replierPersona.username}`;
      if (scheduledKeys.has(seedKey)) continue;
      const due = new Date(postItem.due.getTime() + 4 * 3600000 + nested * 3600000);
      const payload: BotPayload = {
        kind: "comment_reply", seedKey, targetSeedKey: postSeedKey, templateIndex: tplIndex,
        parentAuthorUsername: parentPersona.username, parentCommentBody: parentBody,
      };
      await tables.botSchedule.create({
        bot_user_id: replier.$id, bot_username: replier.username, action: "seed_comment_reply",
        payload: JSON.stringify(payload), due_at: due.toISOString(), status: "pending",
      } as never);
      actions.push(`scheduled seed_comment_reply @${replierPersona.username} due ${due.toISOString()}`);
      nested++;
    }
  } finally {
    await cleanupSessions(ctx);
  }

  return { skipped: actions.length === 0, actions };
}

export { BOT_PERSONAS };
