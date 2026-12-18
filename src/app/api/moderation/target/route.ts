import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, errorResponse } from "@/server/auth";
import { moderateTarget } from "@/server/services";

const schema = z.object({
  target_type: z.enum(["post", "secret", "comment"]),
  target_id: z.string().min(1),
  action: z.enum(["restore", "remove", "remove_strike", "dismiss"]),
  note: z.string().trim().max(1000).default(""),
});

/** Queue-level moderation by target. The author is never returned or shown. */
export async function POST(req: Request) {
  try {
    const admin = await requireAdmin();
    const body = schema.parse(await req.json());
    await moderateTarget(admin, body.target_type, body.target_id, body.action, body.note);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
