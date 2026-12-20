import { NextResponse } from "next/server";
import { errorResponse } from "@/server/auth";
import { runBotTick } from "@/server/botEngine";

/**
 * Bot tick endpoint, called by the Cloudflare Worker cron
 * (workers/bot-tick) every 2 hours — Vercel Hobby crons are capped at
 * 2 jobs/day, so scheduling lives on Cloudflare instead.
 *
 * Auth: shared secret via `Authorization: Bearer <secret>` or
 * `x-bot-tick-secret: <secret>`. Expected value is BOT_TICK_SECRET,
 * falling back to CRON_SECRET. Fails closed (500) when neither is set.
 */
export async function GET(req: Request) {
  try {
    const expected = process.env.BOT_TICK_SECRET || process.env.CRON_SECRET;
    if (!expected) {
      return NextResponse.json({ error: "Tick secret is not configured." }, { status: 500 });
    }
    const auth = req.headers.get("authorization") ?? "";
    const headerSecret = req.headers.get("x-bot-tick-secret") ?? "";
    const bearer = auth.startsWith("Bearer ") ? auth.slice("Bearer ".length) : "";
    if (bearer !== expected && headerSecret !== expected) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const origin = new URL(req.url).origin;
    const summary = await runBotTick({ origin });
    return NextResponse.json({ ok: true, paused: summary.paused, postsPaused: summary.postsPaused, likesPaused: summary.likesPaused, commentPaused: summary.commentPaused, actionCount: summary.actions.length, actions: summary.actions });
  } catch (e) {
    return errorResponse(e);
  }
}
