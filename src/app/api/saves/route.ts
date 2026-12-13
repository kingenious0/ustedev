import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveUser, errorResponse } from "@/server/auth";
import { toggleSave } from "@/server/services";

const schema = z.object({
  target_type: z.enum(["post", "secret", "comment"]),
  target_id: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    const body = schema.parse(await req.json());
    const saved = await toggleSave(user, body.target_type, body.target_id);
    return NextResponse.json({ saved });
  } catch (e) {
    return errorResponse(e);
  }
}
