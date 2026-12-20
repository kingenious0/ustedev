/* eslint-disable @typescript-eslint/no-explicit-any */
import { randomInt } from "node:crypto";
import { tables } from "./appwrite";
import { getAppConfig, getSealedCommentAuthorsFor, resolveCommentAuthorId } from "./sealed";
import { notify } from "./services";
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

// Conversation mode (back-and-forth replies): paced well below rate limits.
const CONVERSE_MAX_REPLIES_PER_RUN = 3;
const CONVERSE_COOLDOWN_MINUTES = 45;
const CONVERSE_REPLY_PROBABILITY = 0.5;
const MAX_BOT_TURNS_PER_CHAIN = 6;
const MAX_BOT_COMMENTS_PER_POST_CEILING = 15;
const CONVERSE_MAX_POST_AGE_DAYS = 7;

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

/* ---------------- conversation mode (back-and-forth replies) ----------------
 * When a human replies to a bot comment, the SAME bot replies back as the
 * SAME thread alias, with the reply chain as context. Pacing: dedicated
 * 10-min cron + 50% chance per due thread + 45-min per-bot cooldown +
 * chain/per-post caps — lively, but well under LLM/API rate limits. */

function briefForBot(botId: string): string {
  let h = 0;
  for (const ch of botId) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PERSONA_BRIEFS[h % PERSONA_BRIEFS.length];
}

async function listAllCommenterIds(): Promise<Set<string>> {
  const res = await tables.users.list({
    queries: (q: any) => [q.equal("is_bot", true), q.equal("bot_persona", "commenter"), q.limit(100)],
  }).catch(() => ({ rows: [] as any[] }));
  return new Set((res.rows as any[]).map((u) => String(u.$id)));
}

async function botActiveSince(botId: string, minutes: number): Promise<boolean> {
  const since = new Date(Date.now() - minutes * 60 * 1000).toISOString();
  const res = await tables.botLogs.list({
    queries: (q: any) => [q.equal("bot_user_id", botId), q.equal("action", "bot_comment"), q.equal("abstained", false), q.greaterThanEqual("$createdAt", since), q.limit(1)],
  }).catch(() => ({ rows: [] as any[] }));
  return res.rows.length > 0;
}

/** True when this human message already got a bot outcome (reply or logged abstention). */
async function conversationHandled(parentCommentId: string): Promise<boolean> {
  const res = await tables.botLogs.list({
    queries: (q: any) => [q.equal("action", "bot_comment"), q.equal("parent_comment_id", parentCommentId), q.limit(1)],
  }).catch(() => ({ rows: [] as any[] }));
  return res.rows.length > 0;
}

export async function runCommentConversations(opts: { dryRun?: boolean; force?: boolean } = {}): Promise<string[]> {
  const actions: string[] = [];
  const cfg = await getAppConfig<{ paused?: boolean }>("comment_bots").catch(() => ({ paused: false }));
  if (cfg?.paused) return actions;
  const bots = await listCommentBots();
  if (bots.length === 0) return actions;
  const botById = new Map(bots.map((b) => [b.id, b]));
  const allBotIds = await listAllCommenterIds();

  const recentLogs = await tables.botLogs.list({
    queries: (q: any) => [q.equal("action", "bot_comment"), q.equal("abstained", false), q.orderDesc("$createdAt"), q.limit(200)],
  }).catch(() => ({ rows: [] as any[] }));
  const threadIds: string[] = [];
  for (const r of recentLogs.rows as any[]) {
    const tid = String(r.thread_post_id ?? "");
    if (tid && !threadIds.includes(tid)) threadIds.push(tid);
  }
  if (threadIds.length === 0) return actions;

  let recentTexts: string[] | null = null;
  let replied = 0;
  let attempted = 0;

  for (const threadId of threadIds.slice(0, 30)) {
    if (!opts.dryRun && (replied >= CONVERSE_MAX_REPLIES_PER_RUN || attempted >= 6)) break;
    const post = await tables.posts.get(threadId).catch(() => null) as any;
    if (!post || post.is_removed) continue;
    if (Date.now() - new Date(post.$createdAt).getTime() > CONVERSE_MAX_POST_AGE_DAYS * 86400000) continue;

    const commentsRes = await tables.comments.list({
      queries: (q: any) => [q.equal("target_id", threadId), q.equal("is_removed", false), q.orderAsc("$createdAt"), q.limit(500)],
    }).catch(() => ({ rows: [] as any[] }));
    const comments = commentsRes.rows as any[];
    if (comments.length === 0) continue;
    const sealedMap = await getSealedCommentAuthorsFor(comments.map((c) => c.$id)).catch(() => new Map());
    const authorOf = (c: any): string => String(c.author_id || sealedMap.get(c.$id)?.author_id || "");
    const isBotComment = (c: any): boolean => allBotIds.has(authorOf(c));
    if (comments.filter(isBotComment).length >= MAX_BOT_COMMENTS_PER_POST_CEILING) continue;
    const byId = new Map(comments.map((c) => [c.$id, c]));

    // Due conversations: human comments whose nearest bot ancestor has not
    // replied since, oldest waiting first.
    let due: { human: any; chain: any[]; botId: string; anchor: any } | null = null;
    for (const c of comments) {
      if (isBotComment(c)) continue;
      const chain: any[] = [];
      let cur: any = c;
      let anchorBot: any = null;
      let anchorBotId = "";
      let botTurns = 0;
      while (cur?.parent_id) {
        cur = byId.get(cur.parent_id);
        if (!cur) break;
        chain.unshift(cur);
        if (isBotComment(cur)) {
          botTurns++;
          if (!anchorBot) { anchorBot = cur; anchorBotId = authorOf(cur); }
        }
      }
      if (!anchorBot || botTurns >= MAX_BOT_TURNS_PER_CHAIN) continue;
      const alreadyReplied = comments.some((o) => o.$createdAt > c.$createdAt && authorOf(o) === anchorBotId);
      if (alreadyReplied) continue;
      due = { human: c, chain, botId: anchorBotId, anchor: anchorBot };
      break;
    }
    if (!due) continue;

    const bot = botById.get(due.botId);
    if (!bot) continue; // original bot individually paused/gone — don't substitute personas
    attempted++;
    if (!opts.force) {
      if (Math.random() >= CONVERSE_REPLY_PROBABILITY) continue;
      if (await botActiveSince(bot.id, CONVERSE_COOLDOWN_MINUTES)) continue;
    }
    if (await conversationHandled(due.human.$id)) continue;

    // Same thread alias as this bot's earlier comment here (persona continuity).
    const botFirst = comments.find((c) => authorOf(c) === bot.id);
    const alias = String(sealedMap.get(due.anchor.$id)?.alias_name || due.anchor.alias_name || sealedMap.get(botFirst?.$id ?? "")?.alias_name || botFirst?.alias_name || "Anonymous");
    const human = due.human;
    const labelOf = (x: any): string =>
      authorOf(x) === bot.id ? `You (${alias})`
        : isBotComment(x) ? `Another student (${x.alias_name || "Anonymous"})`
        : x.alias_name ? String(x.alias_name)
        : "A student";
    const transcript = [...due.chain, human].map((x) => `${labelOf(x)}: ${String(x.body ?? "").slice(0, 300)}`).join("\n");

    if (!recentTexts) recentTexts = await recentBotCommentTexts(50);
    const prompt = [
      `You are ${briefForBot(bot.id)}.`,
      post.community_id ? "" : "Community: campus feed (no community)",
      post.title ? `POST TITLE: ${String(post.title).slice(0, 200)}` : "",
      `POST BODY: ${String(post.body ?? "").slice(0, 400)}`,
      `\nConversation so far:\n${transcript}`,
      `\nThe last message is from another student. Reply to it naturally and keep the conversation going, as the same person (${alias}). Output ABSTAIN if the conversation has run its course or you have nothing genuine to add.`,
    ].filter(Boolean).join("\n");
    const system = `${SYSTEM}\n\n${STYLE_RULES}\nYou are continuing a back-and-forth conversation in the replies. Answer what they said, keep the same opinions/persona as your earlier messages, and stay in character.`;
    const llm = await generateText(prompt, system);
    if (!llm.ok) {
      if (!opts.dryRun) await logBotComment({ bot_user_id: bot.id, bot_username: bot.username, abstained: true, llm_model: llm.model, detail: `llm unavailable: ${llm.error ?? "unknown"}`, display_name: alias, thread_post_id: threadId, parent_comment_id: human.$id });
      continue;
    }
    let text = cleanLlmText(llm.text);
    let abstained = /^abstain\b/i.test(text) || text.length < 8;
    if (!abstained) {
      const tooSimilar = recentTexts.some((r) => similarity(r, text) > 0.7);
      if (tooSimilar) {
        const retry = await generateText(prompt, `${system}\nWrite something different from your usual phrasing.`);
        const retryText = retry.ok ? cleanLlmText(retry.text) : "";
        if (retryText && !/^abstain\b/i.test(retryText) && !recentTexts.some((r) => similarity(r, retryText) > 0.7)) text = retryText;
        else abstained = true;
      }
    }
    if (abstained) {
      if (!opts.dryRun) await logBotComment({ bot_user_id: bot.id, bot_username: bot.username, abstained: true, llm_model: llm.model, detail: "abstained (conversation)", display_name: alias, thread_post_id: threadId, parent_comment_id: human.$id });
      actions.push(`abstained (conversation) @${bot.username}`);
      continue;
    }

    if (opts.dryRun) {
      actions.push(`[dry-run converse] @${bot.username} as ${alias}: ${text.slice(0, 80)}`);
      replied++;
      continue;
    }

    const comment = await tables.comments.create({
      target_id: threadId, target_type: "post", body: text, is_anonymous: true, alias_name: alias,
      parent_id: human.$id, score: 0, target_likes: drawTargetLikes("comment"),
    } as never).catch(() => null);
    if (!comment) continue;
    await tables.sealedCommentAuthors.create({ comment_id: comment.$id, author_id: bot.id, alias_name: alias, thread_post_id: threadId } as never).catch(() => undefined);
    await tables.posts.update(threadId, { comment_count: ((await tables.posts.get(threadId)).comment_count ?? 0) + 1 } as never).catch(() => undefined);
    await logBotComment({ bot_user_id: bot.id, bot_username: bot.username, target_id: comment.$id, detail: text, llm_model: llm.model, display_name: alias, thread_post_id: threadId, parent_comment_id: human.$id });
    // Anonymous-style notification to the human (no bot identity/actor id exposed).
    const recipient = await resolveCommentAuthorId(human).catch(() => "");
    if (recipient && recipient !== bot.id) {
      await notify(recipient, "", "reply", "comment", comment.$id, `${alias} replied: ${text}`).catch(() => undefined);
    }
    replied++;
    actions.push(`@${bot.username} as ${alias} (replied back): ${text.slice(0, 60)}`);
  }
  return actions;
}
