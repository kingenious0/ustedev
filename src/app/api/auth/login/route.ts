import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validation";
import { createSession, setSessionCookie, syntheticEmail, getCurrentUser, clearSessionCookie, errorResponse, HttpError } from "@/server/auth";
import { findActiveBan } from "@/server/repos";
import { currentUserPayload } from "@/server/serialize";

export async function POST(req: Request) {
  try {
    const body = loginSchema.parse(await req.json());
    const username = body.username.trim();
    const secret = await createSession(syntheticEmail(username), body.password);
    await setSessionCookie(secret);
    const user = await getCurrentUser();
    if (!user) throw new HttpError(401, "Those details don't match.");
    const ban = await findActiveBan(user.$id);
    if (ban) {
      await clearSessionCookie();
      throw new HttpError(403, "This account is banned.");
    }
    return NextResponse.json({ user: currentUserPayload(user) });
  } catch (e) {
    return errorResponse(e);
  }
}
