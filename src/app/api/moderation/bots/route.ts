import { NextResponse } from "next/server";
import { requireAdmin, errorResponse, HttpError } from "@/server/auth";
import { setBotsPaused } from "@/server/botEngine";

/** Pause/resume all bots ({paused}) or one bot ({botUserId, paused}) instantly (admin only). Effective on the next tick / worker run. */
export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const body = (await req.json().catch(() => ({}))) as { paused?: unknown; botUserId?: unknown; bot_user_id?: unknown };
    if (typeof body.paused !== "boolean") throw new HttpError(400, "paused must be a boolean.");
    const botUserId = typeof body.botUserId === "string" ? body.botUserId : typeof body.bot_user_id === "string" ? body.bot_user_id : null;
    if (botUserId) {
      const { tables } = await import("@/server/appwrite");
      await tables.users.update(botUserId, { bot_paused: body.paused } as never);
      return NextResponse.json({ botUserId, paused: body.paused });
    }
    await setBotsPaused(body.paused);
    return NextResponse.json({ paused: body.paused });
  } catch (e) {
    return errorResponse(e);
  }
}
