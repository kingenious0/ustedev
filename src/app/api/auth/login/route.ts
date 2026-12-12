import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validation";
import {
  createSession, setSessionCookie, syntheticEmail, getCurrentUser,
  clearSessionCookie, errorResponse, HttpError, resolveIdentifier, needsPhoneVerification, deleteSession,
} from "@/server/auth";
import { findActiveBan } from "@/server/repos";
import { currentUserPayload } from "@/server/serialize";
import { checkRateLimit, clientIp } from "@/server/ratelimit";
import { maskPhone } from "@/server/otp";

export async function POST(req: Request) {
  try {
    const body = loginSchema.parse(await req.json());
    const identifier = body.identifier.trim();
    const ip = clientIp(req);
    if (!(await checkRateLimit(`login:ip:${ip}`, 15, 600)) || !(await checkRateLimit(`login:id:${identifier.toLowerCase()}`, 10, 600))) {
      throw new HttpError(429, "Too many tries. Wait a few minutes and try again.");
    }
    const account = await resolveIdentifier(identifier);
    if (!account) throw new HttpError(401, "Those details don't match.");
    const secret = await createSession(syntheticEmail(account.username), body.password);
    await setSessionCookie(secret);
    const user = await getCurrentUser();
    if (!user) throw new HttpError(401, "Those details don't match.");
    const ban = await findActiveBan(user.$id);
    if (ban) {
      await deleteSession(secret).catch(() => undefined);
      await clearSessionCookie();
      throw new HttpError(403, "This account is banned.");
    }
    if (needsPhoneVerification(user)) {
      await deleteSession(secret).catch(() => undefined);
      await clearSessionCookie();
      return NextResponse.json(
        { needsVerification: true, username: user.username, maskedPhone: user.phone ? maskPhone(user.phone) : "" },
        { status: 403 },
      );
    }
    return NextResponse.json({ user: currentUserPayload(user) });
  } catch (e) {
    return errorResponse(e);
  }
}
