/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, errorResponse } from "@/server/auth";
import { tables } from "@/server/appwrite";

const schema = z.object({ paused: z.boolean() });

/** Pause/resume the comment-only bots (stored in app_config, effective next tick). */
export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const { paused } = schema.parse(await req.json());
    const value = JSON.stringify({ paused });
    const existing = await tables.appConfig.list({ queries: (q: any) => [q.equal("key", "comment_bots"), q.limit(1)] });
    const row = existing.rows[0];
    if (row) await tables.appConfig.update(row.$id, { value_json: value } as never);
    else await tables.appConfig.create({ key: "comment_bots", value_json: value } as never);
    return NextResponse.json({ paused });
  } catch (e) {
    return errorResponse(e);
  }
}
