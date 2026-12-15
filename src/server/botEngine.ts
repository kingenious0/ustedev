import { tables, usersAdmin } from "./appwrite";
import {
  listBotUsers, listPosts, listSecrets, listBotLogsSince, listAllBotLogs, listRecentBotLogs, getBotSettings,
} from "./repos";
import { BOT_PERSONAS, personaForUsername, type BotPersona } from "../lib/bot-personas";
import type { Users } from "./generated/appwrite/types";

/**
 * Live-bot engine. Content actions ALWAYS go through the public API routes
 * (POST /api/posts, /api/secrets, /api/comments, /api/votes) with a real
 * bot session cookie — never direct DB writes — so validation, rate
 * limits, notifications and moderation behave exactly as for humans.
 * The only direct writes are bot_logs rows (audit + daily limits) and the
 * bot_settings singleton (pause switch).
 *
 * Daily limits (enforced from bot_logs): 1 post-or-secret, 2 comments
 * (incl. secret replies), 1 upvote per bot per 24h.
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

/* ---------------- logging + daily limits ---------------- */

type LogAction = "post" | "secret" | "comment" | "secret_reply" | "vote" | "seed_post" | "seed_secret" | "seed_comment" | "seed_secret_reply" | "seed_vote" | "error";

async function logBotAction(bot: Users, action: LogAction | string, targetType: string, targetId: string, detail: string) {
  await tables.botLogs.create({
    bot_user_id: bot.$id,
    bot_username: bot.username,
    action,
    target_type: targetType,
    target_id: targetId,
    detail: detail.slice(0, 500),
  } as never).catch(() => undefined);
}

function categorize(action: string): "posts" | "comments" | "votes" | null {
  if (["post", "secret", "seed_post", "seed_secret"].includes(action)) return "posts";
  if (["comment", "secret_reply", "seed_comment", "seed_secret_reply"].includes(action)) return "comments";
  if (["vote", "seed_vote"].includes(action)) return "votes";
  return null;
}

/* ---------------- bot sessions + API calls ---------------- */

async function createBotSession(userId: string): Promise<{ secret: string; sessionId: string }> {
  const session = (await usersAdmin.createSession(userId)) as unknown as { secret?: string; $id?: string };
  if (!session.secret) throw new Error("Bot session creation returned no secret.");
  return { secret: session.secret, sessionId: session.$id ?? "" };
}

async function botApi(origin: string, secret: string, path: string, body: unknown): Promise<{ id?: string }> {
  const res = await fetch(`${origin}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie: `ustedev_session=${secret}` },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
  if (!res.ok) throw new Error(data.error || `${path} failed (${res.status}).`);
  return data;
}

/* ---------------- content selection ---------------- */

function unusedPosts(persona: BotPersona, usedDetails: string[]) {
  return persona.posts.filter((p) => !usedDetails.some((d) => d.includes(p.title)));
}
function unusedSecrets(persona: BotPersona, usedDetails: string[]) {
  return persona.secrets.filter((s) => !usedDetails.some((d) => d.includes(s.slice(0, 40))));
}

interface TickSummary {
  paused: boolean;
  actions: string[];
}

export async function runBotTick(opts: { origin: string; dryRun?: boolean }): Promise<TickSummary> {
  const { origin, dryRun = false } = opts;
  const actions: string[] = [];
  if (await isBotsPaused()) return { paused: true, actions };

  const bots = (await listBotUsers()).rows;
  if (bots.length === 0) return { paused: false, actions };
  const botIds = new Set(bots.map((b) => b.$id));

  const [postsRes, secretsRes] = await Promise.all([listPosts({ limit: 30 }), listSecrets(20)]);
  const recentPosts = postsRes.rows;
  const recentSecrets = secretsRes.rows;

  for (const bot of shuffle(bots)) {
    const persona = personaForUsername(bot.username);
    if (!persona) continue;

    let secret: string | null = null;
    let sessionId = "";
    const ensureSecret = async () => {
      if (!secret) {
        const s = await createBotSession(bot.$id);
        secret = s.secret;
        sessionId = s.sessionId;
      }
      return secret;
    };

    try {
      const sinceIso = new Date(Date.now() - DAY_MS).toISOString();
      const logs24 = (await listBotLogsSince(bot.$id, sinceIso, 100)).rows;
      const counts = { posts: 0, comments: 0, votes: 0 };
      for (const l of logs24) {
        const c = categorize(String(l.action ?? ""));
        if (c) counts[c]++;
      }
      const allLogs = dryRun ? [] : (await listAllBotLogs(bot.$id, 200)).rows;
      const usedDetails = allLogs.map((l) => String(l.detail ?? ""));
      const commentedTargets = new Set(allLogs.filter((l) => categorize(String(l.action ?? "")) === "comments").map((l) => String(l.target_id ?? "")));
      const votedTargets = new Set(allLogs.filter((l) => categorize(String(l.action ?? "")) === "votes").map((l) => String(l.target_id ?? "")));

      /* --- maybe post / secret --- */
      if (counts.posts < 1 && rnd() < persona.postProbability) {
        const asSecret = rnd() < persona.secretProbability;
        if (asSecret) {
          const pool = unusedSecrets(persona, usedDetails);
          const text = choice(pool.length ? pool : persona.secrets);
          if (text) {
            const label = `@${bot.username} secret: ${text.slice(0, 60)}…`;
            if (dryRun) actions.push(`[dry-run] ${label}`);
            else {
              const r = await botApi(origin, await ensureSecret(), "/api/secrets", { body: text });
              await logBotAction(bot, "secret", "secret", r.id ?? "", text);
              actions.push(label);
            }
            counts.posts++;
          }
        } else {
          const poolAll = persona.posts;
          const wantProject = rnd() < persona.projectProbability;
          const filtered = unusedPosts(persona, usedDetails).filter((p) => wantProject ? p.type === "project" : p.type === "discussion");
          const anyOfKind = poolAll.filter((p) => wantProject ? p.type === "project" : p.type === "discussion");
          const tpl = choice(filtered.length ? filtered : anyOfKind);
          if (tpl) {
            const label = `@${bot.username} ${tpl.type} post: ${tpl.title}`;
            if (dryRun) actions.push(`[dry-run] ${label}`);
            else {
              const r = await botApi(origin, await ensureSecret(), "/api/posts", {
                type: tpl.type,
                title: tpl.title,
                body: tpl.body,
                community_slug: "",
                tech_stack: tpl.tech_stack ?? [],
                repo_url: tpl.repo_url ?? "",
                live_url: "",
                link_url: "",
                looking_for: tpl.looking_for ?? "",
                collab_intent: tpl.looking_for ? "seeking_teammates" : "none",
                is_open_to_collab: !!tpl.looking_for,
                status: tpl.type === "project" ? (tpl.status ?? "in_progress") : null,
                attachment_ids: [],
              });
              await logBotAction(bot, "post", "post", r.id ?? "", tpl.title);
              actions.push(label);
              // The new post becomes a comment target for later bots this tick.
              recentPosts.unshift({ $id: r.id ?? "", author_id: bot.$id, title: tpl.title } as never);
            }
            counts.posts++;
          }
        }
      }

      /* --- maybe comment (up to 2/day) --- */
      for (let slot = 0; slot < 2 && counts.comments < 2; slot++) {
        if (rnd() >= (slot === 0 ? 0.65 : 0.35)) break;
        const replyToSecret = rnd() < 0.35;
        if (replyToSecret) {
          const pool = recentSecrets.filter((s) => s.author_id !== bot.$id && !commentedTargets.has(s.$id));
          const target = (pool.filter((s) => botIds.has(s.author_id)).length && rnd() < 0.6)
            ? choice(pool.filter((s) => botIds.has(s.author_id)))
            : choice(pool);
          const text = choice(persona.secretReplies);
          if (!target || !text) continue;
          const label = `@${bot.username} replied to a secret: ${text.slice(0, 50)}…`;
          if (dryRun) actions.push(`[dry-run] ${label}`);
          else {
            const r = await botApi(origin, await ensureSecret(), "/api/comments", {
              target_id: target.$id, target_type: "secret", body: text, parent_id: "",
            });
            await logBotAction(bot, "secret_reply", "secret", target.$id, text);
            actions.push(label);
            commentedTargets.add(target.$id);
            void r;
          }
          counts.comments++;
        } else {
          const pool = recentPosts.filter((p) => p.author_id !== bot.$id && !commentedTargets.has(p.$id));
          const target = (pool.filter((p) => botIds.has(p.author_id)).length && rnd() < 0.6)
            ? choice(pool.filter((p) => botIds.has(p.author_id)))
            : choice(pool);
          const text = choice(persona.comments);
          if (!target || !text) continue;
          const label = `@${bot.username} commented on "${(target as { title?: string }).title ?? "a post"}": ${text.slice(0, 50)}…`;
          if (dryRun) actions.push(`[dry-run] ${label}`);
          else {
            await botApi(origin, await ensureSecret(), "/api/comments", {
              target_id: target.$id, target_type: "post", body: text, parent_id: "",
            });
            await logBotAction(bot, "comment", "post", target.$id, `${text} — on: ${(target as { title?: string }).title ?? target.$id}`);
            actions.push(label);
            commentedTargets.add(target.$id);
          }
          counts.comments++;
        }
      }

      /* --- maybe upvote (max 1/day) --- */
      if (counts.votes < 1 && rnd() < 0.45) {
        const pool = recentPosts.filter((p) => p.author_id !== bot.$id && !votedTargets.has(p.$id));
        const target = choice(pool);
        if (target) {
          const label = `@${bot.username} upvoted "${(target as { title?: string }).title ?? "a post"}"`;
          if (dryRun) actions.push(`[dry-run] ${label}`);
          else {
            await botApi(origin, await ensureSecret(), "/api/votes", {
              target_id: target.$id, target_type: "post", value: 1, allow_downvote: true,
            });
            await logBotAction(bot, "vote", "post", target.$id, (target as { title?: string }).title ?? "");
            actions.push(label);
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`[bots] @${bot.username} failed:`, msg);
      if (!dryRun) await logBotAction(bot, "error", "", "", msg).catch(() => undefined);
      actions.push(`error: @${bot.username} — ${msg}`);
    } finally {
      if (sessionId) await usersAdmin.deleteSession(bot.$id, sessionId).catch(() => undefined);
    }
  }

  return { paused: false, actions };
}

/* ---------------- one-time seed ---------------- */

const SEED_PLAN: Array<{ username: string; kind: "post" | "secret"; index: number }> = [
  { username: "codekwame", kind: "post", index: 0 },
  { username: "amabuilds", kind: "post", index: 0 },
  { username: "esidesigns", kind: "post", index: 0 },
  { username: "tundelurks", kind: "secret", index: 0 },
  { username: "codekwame", kind: "post", index: 1 },
  { username: "amabuilds", kind: "post", index: 1 },
  { username: "esidesigns", kind: "post", index: 1 },
  { username: "tundelurks", kind: "secret", index: 1 },
  { username: "codekwame", kind: "secret", index: 0 },
  { username: "amabuilds", kind: "post", index: 2 },
  { username: "esidesigns", kind: "secret", index: 0 },
  { username: "tundelurks", kind: "secret", index: 2 },
  { username: "codekwame", kind: "post", index: 2 },
  { username: "amabuilds", kind: "secret", index: 2 },
  { username: "tundelurks", kind: "post", index: 0 },
  { username: "tundelurks", kind: "secret", index: 3 },
];

export async function runBotSeed(origin: string): Promise<{ skipped: boolean; actions: string[] }> {
  await ensureBotSettings();
  const recent = (await listRecentBotLogs(100)).rows;
  if (recent.some((l) => String(l.action ?? "").startsWith("seed_"))) {
    return { skipped: true, actions: ["seed already applied — skipping content"] };
  }

  const bots = (await listBotUsers()).rows;
  const byUsername = new Map(bots.map((b) => [b.username.toLowerCase(), b]));
  const sessions = new Map<string, { secret: string; sessionId: string }>();
  const secretFor = async (bot: Users) => {
    const key = bot.username.toLowerCase();
    let s = sessions.get(key);
    if (!s) {
      s = await createBotSession(bot.$id);
      sessions.set(key, s);
    }
    return s.secret;
  };

  const actions: string[] = [];
  const createdPosts: Array<{ id: string; authorId: string; title: string }> = [];
  const createdSecrets: Array<{ id: string; authorId: string }> = [];

  try {
    for (const item of SEED_PLAN) {
      const bot = byUsername.get(item.username);
      const persona = personaForUsername(item.username);
      if (!bot || !persona) continue;
      if (item.kind === "secret") {
        const text = persona.secrets[item.index];
        if (!text) continue;
        const r = await botApi(origin, await secretFor(bot), "/api/secrets", { body: text });
        await logBotAction(bot, "seed_secret", "secret", r.id ?? "", text);
        createdSecrets.push({ id: r.id ?? "", authorId: bot.$id });
        actions.push(`seed secret @${bot.username}: ${text.slice(0, 60)}…`);
      } else {
        const tpl = persona.posts[item.index];
        if (!tpl) continue;
        const r = await botApi(origin, await secretFor(bot), "/api/posts", {
          type: tpl.type,
          title: tpl.title,
          body: tpl.body,
          community_slug: "",
          tech_stack: tpl.tech_stack ?? [],
          repo_url: tpl.repo_url ?? "",
          live_url: "",
          link_url: "",
          looking_for: tpl.looking_for ?? "",
          collab_intent: tpl.looking_for ? "seeking_teammates" : "none",
          is_open_to_collab: !!tpl.looking_for,
          status: tpl.type === "project" ? (tpl.status ?? "in_progress") : null,
          attachment_ids: [],
        });
        await logBotAction(bot, "seed_post", "post", r.id ?? "", tpl.title);
        createdPosts.push({ id: r.id ?? "", authorId: bot.$id, title: tpl.title });
        actions.push(`seed ${tpl.type} @${bot.username}: ${tpl.title}`);
      }
    }

    // Cross-bot conversation: comments on each other's seeded posts.
    const botList = bots.filter((b) => personaForUsername(b.username));
    let commentIdx = 0;
    for (const post of createdPosts) {
      const commenters = botList.filter((b) => b.$id !== post.authorId);
      const commenter = commenters[commentIdx % commenters.length];
      const persona = commenter ? personaForUsername(commenter.username) : null;
      if (!commenter || !persona) continue;
      const text = persona.comments[commentIdx % persona.comments.length];
      await botApi(origin, await secretFor(commenter), "/api/comments", {
        target_id: post.id, target_type: "post", body: text, parent_id: "",
      });
      await logBotAction(commenter, "seed_comment", "post", post.id, `${text} — on: ${post.title}`);
      actions.push(`seed comment @${commenter.username} on "${post.title}"`);
      commentIdx++;
    }

    // Anonymous replies on the first few seeded secrets.
    let replyIdx = 0;
    for (const secret of createdSecrets.slice(0, 4)) {
      const repliers = botList.filter((b) => b.$id !== secret.authorId);
      const replier = repliers[replyIdx % repliers.length];
      const persona = replier ? personaForUsername(replier.username) : null;
      if (!replier || !persona) continue;
      const text = persona.secretReplies[replyIdx % persona.secretReplies.length];
      await botApi(origin, await secretFor(replier), "/api/comments", {
        target_id: secret.id, target_type: "secret", body: text, parent_id: "",
      });
      await logBotAction(replier, "seed_secret_reply", "secret", secret.id, text);
      actions.push(`seed secret reply @${replier.username}`);
      replyIdx++;
    }

    // One cross-bot upvote each so seeded projects don't sit at zero.
    for (let i = 0; i < botList.length; i++) {
      const voter = botList[i];
      const target = createdPosts.find((p) => p.authorId !== voter.$id && p.title.includes("Built"));
      if (!target) continue;
      await botApi(origin, await secretFor(voter), "/api/votes", {
        target_id: target.id, target_type: "post", value: 1, allow_downvote: true,
      });
      await logBotAction(voter, "seed_vote", "post", target.id, target.title);
      actions.push(`seed vote @${voter.username} -> "${target.title}"`);
    }
  } finally {
    for (const [username, s] of sessions) {
      const bot = byUsername.get(username);
      if (bot && s.sessionId) await usersAdmin.deleteSession(bot.$id, s.sessionId).catch(() => undefined);
    }
  }

  return { skipped: false, actions };
}

export { BOT_PERSONAS };
