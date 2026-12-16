import { NextResponse } from "next/server";
import { getAccount, setSessionCookie } from "@/server/auth";
import { getUserById } from "@/server/repos";

import { ENDPOINT, PROJECT_ID } from "@/server/generated/appwrite/constants";

/**
 * OAuth landing point: Appwrite redirects here after a successful provider
 * sign-in with ?userId=&secret= (exchange via POST /account/sessions) or
 * legacy ?sessionId=. We validate, set our httpOnly cookie, then route:
 * existing users → home; new OAuth users → /signup/complete.
 */
export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  const params = new URL(req.url).searchParams;
  let secret = params.get("sessionId") ?? "";

  const userId = params.get("userId") ?? "";
  const exchangeSecret = params.get("secret") ?? "";
  if (!secret && userId && exchangeSecret) {
    const res = await fetch(`${ENDPOINT.replace(/\/$/, "")}/account/sessions`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-appwrite-project": PROJECT_ID },
      body: JSON.stringify({ userId, secret: exchangeSecret }),
    }).catch(() => null);
    const data = (await res?.json().catch(() => ({}))) as { secret?: string } | undefined;
    secret = data?.secret ?? "";
  }
  if (!secret) return NextResponse.redirect(`${origin}/login?error=oauth`, 302);

  const account = await getAccount(secret).catch(() => null);
  if (!account?.$id) return NextResponse.redirect(`${origin}/login?error=oauth`, 302);

  await setSessionCookie(secret);
  const existing = await getUserById(account.$id).catch(() => null);
  return NextResponse.redirect(`${origin}${existing ? "/" : "/signup/complete"}`, 302);
}
