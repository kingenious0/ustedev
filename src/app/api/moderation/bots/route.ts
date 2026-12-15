import { NextResponse } from "next/server";
import { requireAdmin, errorResponse, HttpError } from "@/server/auth";
import { setBotsPaused } from "@/server/botEngine";

/** Pause/resume all live bots instantly (admin only). Effective on the next cron tick / worker run. */
export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const body = (await req.json().catch(() => ({}))) as { paused?: unknown };
    if (typeof body.paused !== "boolean") throw new HttpError(400, "paused must be a boolean.");
    await setBotsPaused(body.paused);
    return NextResponse.json({ paused: body.paused });
  } catch (e) {
    return errorResponse(e);
  }
}
