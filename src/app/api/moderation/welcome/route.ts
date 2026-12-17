import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, errorResponse } from "@/server/auth";
import { tables } from "@/server/appwrite";
import { getWelcomeAnnouncement } from "@/server/repos";

const schema = z.object({
  title: z.string().trim().max(128).default(""),
  body: z.string().trim().max(2000).default(""),
  active: z.boolean().default(true),
});

/** Create/update the pinned welcome announcement shown at the top of the feed (admin only). */
export async function PATCH(req: Request) {
  try {
    const admin = await requireAdmin();
    const body = schema.parse(await req.json().catch(() => ({})));
    const data = { title: body.title, body: body.body, is_active: body.active, created_by: admin.$id };
    const existing = await getWelcomeAnnouncement();
    const row = existing
      ? await tables.announcements.update(existing.$id, data as never)
      : await tables.announcements.create(data as never, { rowId: "welcome" });
    return NextResponse.json({ ok: true, announcement: row });
  } catch (e) {
    return errorResponse(e);
  }
}
