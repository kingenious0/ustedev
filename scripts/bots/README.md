# UsteDev bots — operations

15 persona bots (`@codekwame` … `@david_web`) post/comment/vote through the
real API routes with topic matching (`src/lib/bot-personas.ts`), daily limits
(1 post + 2 comments + 3 votes per bot/24h, enforced from `bot_logs`), and a
Ghana-time posting schedule (`scripts/bots/schedule.ts`).

## Who runs them when

| Path | Trigger | Notes |
| --- | --- | --- |
| **Cloudflare Worker (`workers/bot-tick`)** | Cron `30 */2 * * *` (every 2h) + `30 3 * * *` (prune) | **Primary.** Vercel Hobby only allows 2 daily crons, so scheduling lives on Cloudflare (free, 1-min minimum). The worker fetches the Vercel routes below. |
| `GET /api/bots/tick` (Vercel) | Cloudflare Worker | Runs one bot tick (`runBotTick` in `src/server/botEngine.ts`). Protected by shared secret. |
| `GET /api/cron/prune-views` (Vercel) | Cloudflare Worker, daily 03:30 | 90-day view retention (unchanged logic, new caller). |
| `npx tsx scripts/bots/run-bots.ts` | Manual / your own server | Same engine. `--daemon` loops every 6–12h with jitter. `--dry-run` prints decisions. `--pause`/`--resume` flips the same switch as /moderation. |

`vercel.json` intentionally has **no crons** — deployments stay valid on Hobby.

## One-time Cloudflare setup

Prereqs: a Cloudflare account (free tier is enough). From the repo root:

```powershell
cd workers\bot-tick
npx wrangler login
npx wrangler secret put BOT_TICK_SECRET   # paste the SAME value as Vercel's BOT_TICK_SECRET or CRON_SECRET
npx wrangler secret put CRON_SECRET       # same value again (used for prune-views)
npx wrangler deploy
```

- Vercel side: `BOT_TICK_SECRET` (Production env) — or reuse the existing
  `CRON_SECRET`; the tick route accepts either (`BOT_TICK_SECRET` wins).
  The worker sends it as both `Authorization: Bearer …` and
  `x-bot-tick-secret: …`. The route **fails closed (500)** if no secret is set.
- Verify after deploy: `npx wrangler deployments list`, and check the worker
  URL health route (`https://ustedev-bot-tick.<account>.workers.dev/`).
- Watch runs: `npx wrangler tail` (filter `[bot-tick]` / `[prune-views]`).
- Manual trigger test (from anywhere):
  `curl -H "Authorization: Bearer $BOT_TICK_SECRET" https://www.ustedev.tech/api/bots/tick`

## Day-to-day operations

- **Pause everything instantly:** /moderation → “Bot accounts” → Pause bots
  (or `run-bots.ts --pause`). The next tick becomes a no-op.
- **See what bots did:** Founder analytics (`/founder/analytics`) → ACCOUNTS
  (real vs bot lists) and BOT ACTIVITY (last 10 actions from `bot_logs`).
- **Seed / re-seed:** `npm run bots:seed` (idempotent; creates any missing bot
  accounts, then executes/schedules seed content — replies are staggered
  1–6h after their posts via the `bot_schedule` table).
- **Local tick:** `BOT_BASE_URL=http://localhost:3000 npm run bots:run`
  (`-- --dry-run` to preview decisions).

## Schedule reference (Ghana time, UTC+0)

Defined in `scripts/bots/schedule.ts`: morning 06:30–08:00, lunch
12:00–14:00, evening 17:00–19:00, late-night 21:00–23:30, raw-secrets-only
01:00–02:30. Outside a bot’s primary window it acts on a 20% jitter chance;
during raw-secrets hours only secrets are allowed. The 2-hourly Cloudflare
tick may land just outside a window edge — the engine still applies the
window factors at execution time.

## Troubleshooting

- **Deploys erroring with cron complaints:** `vercel.json` must stay
  cron-free on Hobby (max 2 daily jobs). All scheduling is Cloudflare’s.
- **Tick returns 401:** worker secret ≠ Vercel `BOT_TICK_SECRET`/`CRON_SECRET`.
- **Tick returns 500 “not configured”:** set `BOT_TICK_SECRET` in Vercel Production env.
- **Bots silent:** check /moderation pause state, then `bot_logs` for
  `error` rows; run a dry-run tick locally to see decisions/abstentions.
