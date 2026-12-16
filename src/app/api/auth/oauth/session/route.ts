import { NextResponse } from "next/server";
import { z } from "zod";
import { getAccount, setSessionCookie, errorResponse, HttpError } from "@/server/auth";
import { getUserById } from "@/server/repos";
import { ENDPOINT, PROJECT_ID } from "@/server/generated/appwrite/constants";

const schema = z.object({
  userId: z.string().optional(),
  secret: z.string().optional(),
  sessionId: z.string().optional(),
});

/**
 * Exchange the OAuth credentials delivered to /auth/callback (userId+secret
 * from the URL fragment/query, or legacy sessionId) for a real Appwrite
 * session server-side, set the httpOnly cookie, and report where to land:
 * existing users → "/", new OAuth users → "/signup/complete".
 * Diagnostic logs record keys/statuses only — never credential values.
 */
export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json().catch(() => ({})));
    console.error(`[oauth-session] keys userId=${!!body.userId} secret=${!!body.secret} sessionId=${!!body.sessionId}`);

    let secret = body.sessionId ?? "";
    if (!secret && body.userId && body.secret) {
      const res = await fetch(`${ENDPOINT.replace(/\/$/, "")}/account/sessions/token`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-appwrite-project": PROJECT_ID },
        body: JSON.stringify({ tokenId: body.userId, secret: body.secret }),
      }).catch(() => null);
      console.error(`[oauth-session] exchange status=${res?.status ?? "fetch-error"}`);
      const data = (await res?.json().catch(() => ({}))) as { secret?: string } | undefined;
      console.error(`[oauth-session] exchange response keys=${data ? Object.keys(data).join(",") : "(none)"}`);
      secret = data?.secret ?? "";
      if (!secret && res) {
        // Appwrite returns the session secret via Set-Cookie on this response
        // (body field is redacted for unauthenticated project-only requests).
        const cookies = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [res.headers.get("set-cookie") ?? ""];
        const sessionCookie = cookies.find((c) => c.startsWith("a_session_")) ?? "";
        const cookieValue = decodeURIComponent(sessionCookie.split(";", 1)[0].split("=").slice(1).join("="));
        console.error(`[oauth-session] set-cookie session present=${!!cookieValue} names=${cookies.map((c) => c.split("=", 1)[0]).join(",")}`);
        if (cookieValue) {
          const direct = await getAccount(cookieValue).catch(() => null);
          console.error(`[oauth-session] cookie-secret valid=${!!direct?.$id}`);
          if (direct?.$id) secret = cookieValue;
        }
      }
      if (!secret) {
        // The delivered secret may already BE the session secret (legacy mode).
        const direct = await getAccount(body.secret).catch(() => null);
        console.error(`[oauth-session] delivered-secret-as-session valid=${!!direct?.$id}`);
        if (direct?.$id) secret = body.secret;
      }
      if (!secret && body.secret.split(".").length === 3) {
        // Token-flow redirects deliver a JWT whose payload carries the session secret claim.
        try {
          const payload = JSON.parse(Buffer.from(body.secret.split(".")[1], "base64url").toString("utf8")) as { secret?: unknown };
          const inner = typeof payload?.secret === "string" ? payload.secret : "";
          if (inner) {
            const direct = await getAccount(inner).catch(() => null);
            console.error(`[oauth-session] jwt-inner-secret valid=${!!direct?.$id}`);
            if (direct?.$id) secret = inner;
          }
        } catch { /* not a JWT — ignore */ }
      }
    }
    if (!secret) throw new HttpError(401, "GitHub sign-in didn't go through.");

    const account = await getAccount(secret).catch(() => null);
    if (!account?.$id) {
      const probe = await fetch(`${ENDPOINT.replace(/\/$/, "")}/account`, {
        headers: { "x-appwrite-project": PROJECT_ID, "x-appwrite-session": secret },
      }).catch(() => null);
      const probeBody = (await probe?.json().catch(() => ({}))) as { type?: string; message?: string };
      console.error(`[oauth-session] post-exchange account probe status=${probe?.status ?? "fetch-error"} type=${probeBody.type ?? ""} message=${(probeBody.message ?? "").slice(0, 160)}`);
      throw new HttpError(401, "GitHub sign-in didn't go through.");
    }

    await setSessionCookie(secret);
    const existing = await getUserById(account.$id).catch(() => null);
    console.error(`[oauth-session] success account=${String(account.$id).slice(0, 6)} existing=${!!existing}`);
    return NextResponse.json({ redirectTo: existing ? "/" : "/signup/complete" });
  } catch (e) {
    return errorResponse(e);
  }
}
