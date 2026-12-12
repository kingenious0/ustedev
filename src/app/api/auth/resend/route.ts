import { NextResponse } from "next/server";
import { z } from "zod";
import { errorResponse, getCurrentUser } from "@/server/auth";
import { getUserByUsername } from "@/server/repos";
import { sendOtp } from "@/server/otp";

const schema = z.object({ username: z.string().trim().min(1).optional() });

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json().catch(() => ({})));
    const user = body.username
      ? await getUserByUsername(body.username.trim().toLowerCase())
      : await getCurrentUser();
    if (user?.phone) {
      await sendOtp(user.$id, user.phone, "verify_phone").catch(() => undefined);
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
