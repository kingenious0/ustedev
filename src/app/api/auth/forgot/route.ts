import { NextResponse } from "next/server";
import { z } from "zod";
import { passwordValid } from "@/lib/validation";
import { errorResponse, HttpError, resolveIdentifier } from "@/server/auth";
import { sendOtp, verifyOtp } from "@/server/otp";
import { usersAdmin } from "@/server/appwrite";
import { checkRateLimit, clientIp } from "@/server/ratelimit";

const requestSchema = z.object({ identifier: z.string().trim().min(1) });
const resetSchema = z.object({
  identifier: z.string().trim().min(1),
  code: z.string().regex(/^\d{6}$/),
  new_password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = requestSchema.parse(await req.json());
    const user = await resolveIdentifier(body.identifier).catch(() => null);
    if (user?.phone) {
      await sendOtp(user.$id, user.phone, "reset_password").catch(() => undefined);
    }
    // Always generic: never reveal whether the account exists.
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}

export async function PUT(req: Request) {
  try {
    const body = resetSchema.parse(await req.json());
    if (!passwordValid(body.new_password)) {
      throw new HttpError(400, "Password needs 8+ characters, 1 number, 1 symbol.");
    }
    if (!(await checkRateLimit(`reset:${clientIp(req)}`, 10, 600))) {
      throw new HttpError(429, "Too many tries. Wait a few minutes.");
    }
    const user = await resolveIdentifier(body.identifier).catch(() => null);
    if (!user?.phone) throw new HttpError(400, "That code doesn't match.");
    const ok = await verifyOtp(user.$id, user.phone, "reset_password", body.code);
    if (!ok) throw new HttpError(400, "That code doesn't match.");
    await usersAdmin.updatePassword({ userId: user.$id, password: body.new_password });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
