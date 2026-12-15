import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, errorResponse } from "@/server/auth";
import { adminDeleteContent } from "@/server/services";

const schema = z.object({
  target_type: z.enum(["post", "secret", "comment"]),
  target_id: z.string().min(1),
  reason: z.string().trim().min(1).max(500),
});

/** Admin direct delete with a mandatory reason; the author gets an admin_removed notification carrying it. */
export async function POST(req: Request) {
  try {
    const admin = await requireAdmin();
    const body = schema.parse(await req.json());
    await adminDeleteContent(admin, body.target_type, body.target_id, body.reason);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
