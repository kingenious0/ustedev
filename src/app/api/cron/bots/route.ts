import { NextResponse } from "next/server";
import { errorResponse } from "@/server/auth";
import { runBotTick } from "@/server/botEngine";

/**
 * Vercel Cron (every 8h, see vercel.json) — runs one randomized bot tick.
 * Per-bot daily limits and the /moderation pause switch are enforced in
 * the engine, so extra invocations are harmless.
 */
export async function GET(req: Request) {
  try {
    const secret = process.env.CRON_SECRET;
    if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const origin = new URL(req.url).origin;
    const summary = await runBotTick({ origin });
    return NextResponse.json({ ok: true, ...summary });
  } catch (e) {
    return errorResponse(e);
  }
}
