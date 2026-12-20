/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { requireAdmin, errorResponse, HttpError } from "@/server/auth";
import { setBotsPaused, isBotsPaused, getBotSystemPauses } from "@/server/botEngine";
import { tables } from "@/server/appwrite";

async function upsertBotConfig(key: string, paused: boolean) {
  const value = JSON.stringify({ paused });
  const existing = await tables.appConfig.list({ queries: (q: any) => [q.equal("key", key), q.limit(1)] });
  const row = existing.rows[0];
  if (row) await tables.appConfig.update(row.$id, { value_json: value } as never);
  else await tables.appConfig.create({ key, value_json: value } as never);
}

/**
 * Pause/resume bot systems (admin only, effective next tick):
 * - {system:"posts"|"likes", paused} — per-system switch (app_config).
 * - {botUserId, paused} — one bot account.
 * - {paused} — legacy global switch (still gates post+like bots only).
 */
export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const body = (await req.json().catch(() => ({}))) as { paused?: unknown; botUserId?: unknown; bot_user_id?: unknown; system?: unknown };
    if (typeof body.paused !== "boolean") throw new HttpError(400, "paused must be a boolean.");
    const botUserId = typeof body.botUserId === "string" ? body.botUserId : typeof body.bot_user_id === "string" ? body.bot_user_id : null;
    if (botUserId) {
      await tables.users.update(botUserId, { bot_paused: body.paused } as never);
      return NextResponse.json({ botUserId, paused: body.paused });
    }
    if (body.system === "posts" || body.system === "likes") {
      const key = body.system === "posts" ? "bot_posts" : "bot_likes";
      const otherKey = body.system === "posts" ? "bot_likes" : "bot_posts";
      if (body.paused === false && (await isBotsPaused())) {
        // Materialize the legacy global pause onto the OTHER system first,
        // so resuming this one doesn't accidentally resume both.
        await upsertBotConfig(otherKey, true);
        await setBotsPaused(false);
      }
      await upsertBotConfig(key, body.paused);
      return NextResponse.json({ system: body.system, paused: body.paused, switches: await getBotSystemPauses() });
    }
    await setBotsPaused(body.paused);
    return NextResponse.json({ paused: body.paused, switches: await getBotSystemPauses() });
  } catch (e) {
    return errorResponse(e);
  }
}
