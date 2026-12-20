import { NextResponse } from "next/server";
import { errorResponse } from "@/server/auth";
import { runCommentConversations } from "@/server/commentBots";

/**
 * Conversation-only bot pass (back-and-forth replies), called by the
 * Cloudflare Worker cron every 10 minutes (workers/bot-tick) so replies
 * feel human-paced without speeding up post/like bots. Also runs as a
 * fallback inside the 2h tick. Auth mirrors /api/bots/tick.
 * `?force=1` (secret required) bypasses pacing probability/cooldown.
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
    const force = new URL(req.url).searchParams.get("force") === "1";
    const actions = await runCommentConversations({ force });
    return NextResponse.json({ ok: true, actionCount: actions.length, actions });
  } catch (e) {
    return errorResponse(e);
  }
}
