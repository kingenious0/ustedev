/**
 * UsteDev bot scheduler — Cloudflare Worker cron bridge.
 *
 * Vercel Hobby allows only 2 cron jobs at daily frequency, which can't
 * drive the bot windows. This worker fires every 2 hours (every 10 min
 * for bot conversations, and daily at 03:30 for view-pruning) and calls
 * the protected Vercel routes:
 *   - /api/bots/tick        (every 2h, 30 min past)
 *   - /api/bots/converse    (every 10 min — back-and-forth replies)
 *   - /api/cron/prune-views (daily 03:30)
 *
 * Secrets (set with `wrangler secret put`):
 *   BOT_TICK_SECRET — must match BOT_TICK_SECRET (or CRON_SECRET) on Vercel.
 *   CRON_SECRET     — same value as Vercel's CRON_SECRET for prune-views.
 */

interface Env {
  BOT_TICK_SECRET?: string;
  CRON_SECRET?: string;
}

interface ScheduledEventLike {
  cron: string;
}

interface ExecutionContextLike {
  waitUntil(promise: Promise<unknown>): void;
}

const BASE_URL = "https://www.ustedev.tech";
const PRUNE_CRON = "30 3 * * *";
const CONVERSE_CRON = "*/10 * * * *";

async function callTick(env: Env): Promise<void> {
  const secret = env.BOT_TICK_SECRET ?? env.CRON_SECRET ?? "";
  const res = await fetch(`${BASE_URL}/api/bots/tick`, {
    headers: {
      authorization: `Bearer ${secret}`,
      "x-bot-tick-secret": secret,
      "user-agent": "ustedev-bot-tick-worker",
    },
  });
  const text = await res.text().catch(() => "");
  console.log(`[bot-tick] status=${res.status} body=${text.slice(0, 500)}`);
  if (!res.ok) throw new Error(`bot tick failed: ${res.status} ${text.slice(0, 200)}`);
}

async function callConverse(env: Env): Promise<void> {
  const secret = env.BOT_TICK_SECRET ?? env.CRON_SECRET ?? "";
  const res = await fetch(`${BASE_URL}/api/bots/converse`, {
    headers: {
      authorization: `Bearer ${secret}`,
      "x-bot-tick-secret": secret,
      "user-agent": "ustedev-bot-tick-worker",
    },
  });
  const text = await res.text().catch(() => "");
  console.log(`[bot-converse] status=${res.status} body=${text.slice(0, 500)}`);
  if (!res.ok) throw new Error(`bot converse failed: ${res.status} ${text.slice(0, 200)}`);
}

async function callPruneViews(env: Env): Promise<void> {
  const secret = env.CRON_SECRET ?? env.BOT_TICK_SECRET ?? "";
  const res = await fetch(`${BASE_URL}/api/cron/prune-views`, {
    headers: { authorization: `Bearer ${secret}`, "user-agent": "ustedev-bot-tick-worker" },
  });
  const text = await res.text().catch(() => "");
  console.log(`[prune-views] status=${res.status} body=${text.slice(0, 300)}`);
  if (!res.ok) throw new Error(`prune-views failed: ${res.status} ${text.slice(0, 200)}`);
}

export default {
  async scheduled(event: ScheduledEventLike, env: Env, ctx: ExecutionContextLike) {
    const job = event.cron === PRUNE_CRON ? callPruneViews(env) : event.cron === CONVERSE_CRON ? callConverse(env) : callTick(env);
    ctx.waitUntil(
      job.catch((err) => {
        console.error(`[bot-tick] cron ${event.cron} failed:`, err);
      }),
    );
  },

  async fetch(request: Request, _env: Env) {
    const url = new URL(request.url);
    if (url.pathname === "/" || url.pathname === "/health") {
      return Response.json({ ok: true, service: "ustedev-bot-tick" });
    }
    return Response.json({ error: "Not found" }, { status: 404 });
  },
};
