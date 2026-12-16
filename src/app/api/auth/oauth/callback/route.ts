import { NextResponse } from "next/server";
import { getAccount, setSessionCookie } from "@/server/auth";
import { getUserById } from "@/server/repos";

/**
 * OAuth landing point: Appwrite redirects here with ?sessionId=<secret>
 * after a successful provider sign-in. We validate the session, set our
 * httpOnly cookie, then route: existing users → home; new OAuth users →
 * /signup/complete (username + index number still required).
 */
export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  const secret = new URL(req.url).searchParams.get("sessionId") ?? "";
  if (!secret) return NextResponse.redirect(`${origin}/login?error=oauth`, 302);

  const account = await getAccount(secret).catch(() => null);
  if (!account?.$id) return NextResponse.redirect(`${origin}/login?error=oauth`, 302);

  await setSessionCookie(secret);
  const existing = await getUserById(account.$id).catch(() => null);
  return NextResponse.redirect(`${origin}${existing ? "/" : "/signup/complete"}`, 302);
}
