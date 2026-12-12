import { NextResponse } from "next/server";
import { z } from "zod";
import { otpCodeSchema } from "@/lib/validation";
import {
  createSession, setSessionCookie, syntheticEmail, errorResponse,
  HttpError, getCurrentUser,
} from "@/server/auth";
import { getUserByUsername } from "@/server/repos";
import { tables } from "@/server/appwrite";
import { verifyOtp } from "@/server/otp";
import { currentUserPayload } from "@/server/serialize";
import { checkRateLimit, clientIp } from "@/server/ratelimit";

const schema = z.object({
  username: z.string().trim().min(1).optional(),
  code: otpCodeSchema,
  password: z.string().min(1).optional(),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    let user = body.username ? await getUserByUsername(body.username.trim().toLowerCase()) : await getCurrentUser();
    if (!user && body.username && body.password) {
      // username path without session: password proves ownership before we mark verified
      user = await getUserByUsername(body.username.trim().toLowerCase());
    }
    if (!user?.phone) throw new HttpError(400, "That code doesn't match.");
    if (body.username && !body.password) throw new HttpError(400, "Enter your password to finish signing in.");
    if (!(await checkRateLimit(`verify:${clientIp(req)}`, 20, 600))) {
      throw new HttpError(429, "Too many tries. Wait a few minutes.");
    }
    const ok = await verifyOtp(user.$id, user.phone, "verify_phone", body.code);
    if (!ok) throw new HttpError(400, "That code doesn't match. Check the digits and try again.");
    await tables.users.update(user.$id, { phone_verified: true } as never);
    if (!body.username) {
      const refreshed = await getCurrentUser();
      return NextResponse.json({ user: refreshed ? currentUserPayload(refreshed) : null });
    }
    const secret = await createSession(syntheticEmail(user.username), body.password as string);
    await setSessionCookie(secret);
    const refreshed = await getCurrentUser();
    return NextResponse.json({ user: refreshed ? currentUserPayload(refreshed) : null });
  } catch (e) {
    return errorResponse(e);
  }
}
