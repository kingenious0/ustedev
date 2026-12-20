/* eslint-disable @typescript-eslint/no-explicit-any */
import { randomInt } from "node:crypto";
import { tables } from "./appwrite";
import { getAppConfig } from "./sealed";
import { generateText } from "./llm";
import { drawTargetLikes } from "./likes";

/**
 * Comment-only bots: they never post and never vote.
 * Each comment gets a fresh random Anonymous food name (stored on the comment),
 * the text is generated per post by an LLM (Groq) under strict voice rules,
 * with anti-repetition against the last 50 bot comments and an ABSTAIN option.
 */

export const COMMENT_BOT_COOLDOWN_HOURS = 6;
export const MAX_BOT_COMMENTS_PER_POST = 5;
const MAX_PER_TICK = 6;
const MIN_POST_AGE_HOURS = 1;
const MAX_POST_AGE_HOURS = 48; // comment on posts up to 2 days old

const PERSONA_BRIEFS = [
  "a level 300 CS student who lives on campus and complains about the portal",
  "a fresher still figuring out campus admin and hostel life",
  "a final year student juggling project defence stress",
  "a design-minded student who notices UI details",
  "a gamer who builds small things on a weak laptop",
  "a quiet student who reads more than they post but has strong opinions",
  "a student running small freelance gigs between lectures",
  "a data-curious student who over-thinks everything",
  "a student who commutes daily and knows the shuttle pain",
  "a first-gen student navigating forms nobody explains",
  "a student who cooks for themselves and complains about prices",
  "a part-time student worker who is always tired but always online",
];

const STYLE_RULES = `STYLE RULES (critical):
- Plain casual English, like a student texting a friend.
- 1-2 short sentences, under 20 words total.
- No exclamation marks. No emojis unless the post itself uses one.
- Banned phrases: "That sounds frustrating", "Great point", "Thanks for sharing", "I completely understand", "As an AI", "I can imagine".
- No forced Pidgin grammar or caricature; do not stack slang.
- Ghanaian slang is optional and rare: at most ONE light word (e.g. "Wahala", "Abeg") and only if it feels completely natural. Most comments should have zero slang.
- Never name real lecturers, staff or specific people. No academic, grade or medical advice. No links, phone numbers or emails.
- Do not mention being a bot or an AI.

TONE EXAMPLES (understand the voice; never copy them verbatim):
"The portal has been down since morning. I just closed the tab."
"Same issue here. I thought it was my data."
"This is why I stopped checking until the last week."
"Honestly the timing is the worst part."
"My supervisor still hasn't replied. At this point I'm submitting what I have."`;

const SYSTEM = `You are a real USTED (AAMUSTED) student in Ghana commenting on your campus feed. Write ONLY the comment text, or the single word ABSTAIN if you have nothing genuine to add. Never explain yourself.`;

interface CommentBot { id: string; username: string }

async function listCommentBots(): Promise<CommentBot[]> {
  const res = await tables.users.list({
    queries: (q: any) => [q.equal("is_bot", true), q.equal("bot_persona", "commenter"), q.limit(100)],
  }).catch(() => ({ rows: [] as any[] }));
  // bot_paused may be null on fresh rows; only an explicit true pauses.
  return (res.rows as any[]).filter((u) => u.bot_paused !== true).map((u) => ({ id: String(u.$id), username: String(u.username) }));
}

async function activeAliasNames(): Promise<string[]> {
  const res = await tables.aliasNames.list({ queries: (q: any) => [q.equal("is_active", true), q.limit(500)] }).catch(() => ({ rows: [] as any[] }));
  const names = (res.rows as any[]).map((r) => String(r.name));
  return names;
}

async function namesUsedInThread(postId: string): Promise<Set<string>> {
  const used = new Set<string>();
  const sealed = await tables.sealedThreadAliases.list({ queries: (q: any) => [q.equal("thread_post_id", postId), q.limit(500)] }).catch(() => ({ rows: [] as any[] }));
  for (const r of sealed.rows as any[]) used.add(String(r.alias_name).replace(/^Anonymous\s+/i, "").toLowerCase());
  const comments = await tables.comments.list({ queries: (q: any) => [q.equal("target_id", postId), q.limit(100)] }).catch(() => ({ rows: [] as any[] }));
  for (const c of comments.rows as any[]) if (c.alias_name) used.add(String(c.alias_name).replace(/^Anonymous\s+/i, "").toLowerCase());
  return used;
}

/** Character-bigram Dice coefficient (0-1) for near-duplicate detection. */
export function similarity(a: string, b: string): number {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
  const x = norm(a);
  const y = norm(b);
  if (!x || !y) return 0;
  if (x === y) return 1;
  const bigrams = (s: string) => {
    const m = new Map<string, number>();
    for (let i = 0; i < s.length - 1; i++) m.set(s.slice(i, i + 2), (m.get(s.slice(i, i + 2)) ?? 0) + 1);
    return m;
  };
  const bx = bigrams(x);
  const by = bigrams(y);
  let overlap = 0;
  let total = 0;
  for (const [g, n] of bx) { total += n; overlap += Math.min(n, by.get(g) ?? 0); }
  for (const [, n] of by) total += n;
  return total === 0 ? 0 : (2 * overlap) / total;
}

async function recentBotCommentTexts(n = 50): Promise<string[]> {
  const res = await tables.botLogs.list({
    queries: (q: any) => [q.equal("action", "bot_comment"), q.equal("abstained", false), q.orderDesc("$createdAt"), q.limit(n)],
  }).catch(() => ({ rows: [] as any[] }));
  return (res.rows as any[]).map((r) => String(r.detail ?? ""));
}

async function lastBotAlias(): Promise<string> {
  const res = await tables.botLogs.list({
    queries: (q: any) => [q.equal("action", "bot_comment"), q.orderDesc("$createdAt"), q.limit(1)],
  }).catch(() => ({ rows: [] as any[] }));
  return String((res.rows as any[])[0]?.display_name ?? "");
}

function cleanLlmText(raw: string): string {
  let t = raw.trim();
  t = t.replace(/^["'“”]+|["'“”]+$/g, "").trim();
  t = t.split(/\n/)[0].trim();
  // Hard rule: no emojis in bot comments (pictograph ranges stripped).
  t = t.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "").replace(/\s{2,}/g, " ").trim();
  return t;
}

interface DuePost { id: string; title: string; body: string; communitySlug: string }

async function eligiblePosts(botCounts: Map<string, number>, window: [number, number] = [MIN_POST_AGE_HOURS, MAX_POST_AGE_HOURS]): Promise<DuePost[]> {
  const from = new Date(Date.now() - window[1] * 3600 * 1000).toISOString();
  const to = new Date(Date.now() - window[0] * 3600 * 1000).toISOString();
  const res = await tables.posts.list({
    queries: (q: any) => [q.equal("is_removed", false), q.greaterThanEqual("$createdAt", from), q.lessThanEqual("$createdAt", to), q.orderDesc("$createdAt"), q.limit(50)],
  }).catch(() => ({ rows: [] as any[] }));
  const communities = await tables.communities.list({ queries: (q: any) => [q.limit(100)] }).catch(() => ({ rows: [] as any[] }));
  const slugById = new Map((communities.rows as any[]).map((c) => [c.$id, c.slug]));
  return (res.rows as any[])
    .filter((p) => (botCounts.get(p.$id) ?? 0) < MAX_BOT_COMMENTS_PER_POST)
    .map((p) => ({ id: p.$id, title: String(p.title ?? ""), body: String(p.body ?? ""), communitySlug: p.community_id ? String(slugById.get(p.community_id) ?? "") : "" }));
}

async function botCommentCountsByPost(): Promise<Map<string, number>> {
  const res = await tables.botLogs.list({
    queries: (q: any) => [q.equal("action", "bot_comment"), q.equal("abstained", false), q.orderDesc("$createdAt"), q.limit(500)],
  }).catch(() => ({ rows: [] as any[] }));
  const map = new Map<string, number>();
  for (const r of res.rows as any[]) {
    const pid = String(r.thread_post_id ?? "");
    if (pid) map.set(pid, (map.get(pid) ?? 0) + 1);
  }
  return map;
}

async function botDue(botId: string): Promise<boolean> {
  const since = new Date(Date.now() - COMMENT_BOT_COOLDOWN_HOURS * 3600 * 1000).toISOString();
  const res = await tables.botLogs.list({
    queries: (q: any) => [q.equal("bot_user_id", botId), q.equal("action", "bot_comment"), q.greaterThanEqual("$createdAt", since), q.limit(1)],
  }).catch(() => ({ rows: [] as any[] }));
  return res.rows.length === 0;
}

async function logBotComment(fields: Record<string, unknown>): Promise<void> {
  await tables.botLogs.create({
    bot_user_id: "", bot_username: "", action: "bot_comment", target_type: "comment", target_id: "",
    detail: "", weight: 0, display_name: "", llm_model: "", abstained: false, parent_comment_id: "", thread_post_id: "",
    ...fields,
  } as never).catch(() => undefined);
}

/**
 * One drip pass: up to MAX_PER_TICK due bots comment on posts 1h-2d old.
 * Replies go to existing comments (one level max). Every outcome is logged.
 */
export async function runCommentBots(opts: { dryRun?: boolean; postAgeHours?: [number, number] } = {}): Promise<string[]> {
  const actions: string[] = [];
  const cfg = await getAppConfig<{ paused?: boolean }>("comment_bots").catch(() => ({ paused: false }));
  if (cfg?.paused) return actions;
  const bots = await listCommentBots();
  if (bots.length === 0) return actions;

  const pool = await activeAliasNames();
  if (pool.length === 0) return actions;
  const counts = await botCommentCountsByPost();
  const posts = await eligiblePosts(counts, opts.postAgeHours);
  if (posts.length === 0) return actions;

  const recent = await recentBotCommentTexts(50);
  let lastAlias = await lastBotAlias();
  let acted = 0;

  for (const bot of bots) {
    if (acted >= MAX_PER_TICK) break;
    if (!(await botDue(bot.id))) continue;
    const post = posts[randomInt(posts.length)];
    if ((counts.get(post.id) ?? 0) >= MAX_BOT_COMMENTS_PER_POST) continue;
    const used = await namesUsedInThread(post.id);

    // 30% chance to reply to an existing comment (one level deep).
    let parentId = "";
    let parentText = "";
    if (Math.random() < 0.3) {
      const existing = await tables.comments.list({ queries: (q: any) => [q.equal("target_id", post.id), q.equal("parent_id", ""), q.equal("is_removed", false), q.limit(20)] }).catch(() => ({ rows: [] as any[] }));
      const pick = (existing.rows as any[])[randomInt(Math.max(1, existing.rows.length))];
      if (pick) { parentId = pick.$id; parentText = String(pick.body ?? ""); }
    }

    const persona = PERSONA_BRIEFS[randomInt(PERSONA_BRIEFS.length)];
    const prompt = [
      `You are ${persona}.`,
      post.communitySlug ? `Community: c/${post.communitySlug}` : "Community: campus feed (no community)",
      post.title ? `POST TITLE: ${post.title}` : "",
      `POST BODY: ${post.body.slice(0, 1200)}`,
      parentText ? `\nYou are REPLYING to this comment:\n"${parentText.slice(0, 500)}"\nReply naturally to this comment - agree, add a short thought, or share a similar experience.` : "",
      `\nWrite your comment now, following the rules. Output ABSTAIN if you have nothing genuine to add.`,
    ].filter(Boolean).join("\n");

    const llm = await generateText(prompt, `${SYSTEM}\n\n${STYLE_RULES}`);
    if (!llm.ok) {
      if (!opts.dryRun) await logBotComment({ bot_user_id: bot.id, bot_username: bot.username, abstained: true, llm_model: llm.model, detail: `llm unavailable: ${llm.error ?? "unknown"}`, thread_post_id: post.id, parent_comment_id: parentId });
      continue;
    }

    let text = cleanLlmText(llm.text);
    let abstained = /^abstain\b/i.test(text) || text.length < 8;
    if (!abstained) {
      // Anti-repetition: regenerate once, else abstain.
      const tooSimilar = recent.some((r) => similarity(r, text) > 0.7);
      if (tooSimilar) {
        const retry = await generateText(prompt, `${SYSTEM}\n\n${STYLE_RULES}\nWrite something different from your usual phrasing.`);
        const retryText = retry.ok ? cleanLlmText(retry.text) : "";
        if (retryText && !/^abstain\b/i.test(retryText) && !recent.some((r) => similarity(r, retryText) > 0.7)) text = retryText;
        else abstained = true;
      }
    }

    if (abstained) {
      if (!opts.dryRun) await logBotComment({ bot_user_id: bot.id, bot_username: bot.username, abstained: true, llm_model: llm.model, detail: "abstained", thread_post_id: post.id, parent_comment_id: parentId });
      actions.push(`abstained @${bot.username}`);
      acted++;
      continue;
    }

    // Fresh random food name, unique in the thread and not repeated after the previous bot comment.
    const lastBare = lastAlias.replace(/^Anonymous\s+/i, "").toLowerCase();
    const free = pool.filter((n) => !used.has(n.toLowerCase()) && n.toLowerCase() !== lastBare);
    const bare = (free.length ? free : pool)[randomInt(Math.max(1, (free.length ? free : pool).length))];
    const alias = `Anonymous ${bare}`;

    if (opts.dryRun) {
      counts.set(post.id, (counts.get(post.id) ?? 0) + 1);
      actions.push(`[dry-run] @${bot.username} as ${alias}${parentId ? " (reply)" : ""}: ${text.slice(0, 80)}`);
      acted++;
      continue;
    }

    const comment = await tables.comments.create({
      target_id: post.id, target_type: "post", body: text, is_anonymous: true, alias_name: alias,
      parent_id: parentId, score: 0, target_likes: drawTargetLikes("comment"),
    } as never).catch(() => null);
    if (!comment) continue;
    await tables.sealedCommentAuthors.create({ comment_id: comment.$id, author_id: bot.id, alias_name: alias, thread_post_id: post.id } as never).catch(() => undefined);
    await tables.posts.update(post.id, { comment_count: ((await tables.posts.get(post.id)).comment_count ?? 0) + 1 } as never).catch(() => undefined);
    await logBotComment({ bot_user_id: bot.id, bot_username: bot.username, target_id: comment.$id, detail: text, llm_model: llm.model, display_name: alias, thread_post_id: post.id, parent_comment_id: parentId });
    counts.set(post.id, (counts.get(post.id) ?? 0) + 1);
    lastAlias = alias;
    acted++;
    actions.push(`@${bot.username} as ${alias}${parentId ? " (reply)" : ""}: ${text.slice(0, 60)}`);
  }
  return actions;
}
