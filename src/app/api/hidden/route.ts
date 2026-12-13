import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveUser, errorResponse } from "@/server/auth";
import { listUserHidden } from "@/server/repos";
import { hideItemDb, unhideItemDb } from "@/server/services";

const schema = z.object({
  target_type: z.enum(["post", "secret", "comment"]),
  target_id: z.string().min(1),
});

export async function GET() {
  try {
    const user = await requireActiveUser();
    const res = await listUserHidden(user.$id);
    return NextResponse.json({ hidden: res.rows.map((h) => `${h.target_type}:${h.target_id}`) });
  } catch (e) {
    return errorResponse(e);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    const body = schema.parse(await req.json());
    await hideItemDb(user, body.target_type, body.target_id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await requireActiveUser();
    const body = schema.parse(await req.json());
    await unhideItemDb(user, body.target_type, body.target_id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
