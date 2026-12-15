/**
 * Bot worker — runs one randomized bot tick (or loops with 6–12h jitter
 * in --daemon mode; in production the Vercel cron at /api/cron/bots runs
 * the same engine every 8 hours).
 *
 *   npx tsx scripts/bots/run-bots.ts                  # one tick
 *   npx tsx scripts/bots/run-bots.ts --dry-run        # print decisions only
 *   npx tsx scripts/bots/run-bots.ts --pause          # pause all bots (same switch as /moderation)
 *   npx tsx scripts/bots/run-bots.ts --resume
 *   npx tsx scripts/bots/run-bots.ts --daemon         # loop every 6–12h
 *
 * Env: BOT_BASE_URL (default https://www.ustedev.tech), Appwrite keys from .env.local.
 * Actions go through the real API routes; every action is logged to bot_logs.
 */
import { readFileSync } from "node:fs";

const env: Record<string, string> = { ...(process.env as Record<string, string>) };
for (const line of readFileSync(new URL("../../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m && !env[m[1]]) env[m[1]] = m[2];
}
Object.assign(process.env, env);

const args = new Set(process.argv.slice(2));
const BASE_URL = (env.BOT_BASE_URL ?? "https://www.ustedev.tech").replace(/\/$/, "");
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const engine = await import("../../src/server/botEngine");

  if (args.has("--pause")) {
    await engine.setBotsPaused(true);
    console.log("bots paused");
    return;
  }
  if (args.has("--resume")) {
    await engine.setBotsPaused(false);
    console.log("bots resumed");
    return;
  }

  const dryRun = args.has("--dry-run");
  const tick = async () => {
    const started = new Date().toISOString();
    const summary = await engine.runBotTick({ origin: BASE_URL, dryRun });
    console.log(`[${started}] paused=${summary.paused} actions=${summary.actions.length}${dryRun ? " (dry-run)" : ""}`);
    for (const a of summary.actions) console.log("  " + a);
  };

  if (args.has("--daemon")) {
    console.log(`bot daemon started (base=${BASE_URL}) — Ctrl+C to stop`);
    for (;;) {
      await tick().catch((e) => console.error("tick failed", e));
      const jitterMs = (6 + Math.random() * 6) * 3600 * 1000;
      console.log(`next tick in ${(jitterMs / 3600000).toFixed(1)}h`);
      await sleep(jitterMs);
    }
  }

  await tick();
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
