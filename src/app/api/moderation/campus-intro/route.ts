import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, errorResponse } from "@/server/auth";
import { tables } from "@/server/appwrite";

const schema = z.object({
  body: z.string().trim().min(1).max(500),
  active: z.boolean(),
});

/**
 * Founder/admin editor for the pinned Campus-feed intro. The card is not
 * dismissible by users; `active: false` is the only way it disappears.
 */
export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const { body, active } = schema.parse(await req.json());
    const value = JSON.stringify({ body, active });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const existing = await tables.appConfig.list({ queries: (q: any) => [q.equal("key", "campus_intro"), q.limit(1)] });
    const row = existing.rows[0];
    if (row) await tables.appConfig.update(row.$id, { value_json: value } as never);
    else await tables.appConfig.create({ key: "campus_intro", value_json: value } as never);
    return NextResponse.json({ ok: true, body, active });
  } catch (e) {
    return errorResponse(e);
  }
}
