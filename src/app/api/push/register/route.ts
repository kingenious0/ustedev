import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveUser, errorResponse } from "@/server/auth";
import { registerPushDevice } from "@/server/services";

const schema = z.object({
  token: z.string().trim().min(1).max(512),
  platform: z.enum(["android", "ios"]),
});

export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    const body = schema.parse(await req.json());
    await registerPushDevice(user, body.token, body.platform);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
