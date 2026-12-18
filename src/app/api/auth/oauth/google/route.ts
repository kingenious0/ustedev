import { NextResponse } from "next/server";
import { Account, Client, OAuthProvider } from "node-appwrite";
import { ENDPOINT, PROJECT_ID } from "@/server/generated/appwrite/constants";
import { getCurrentUser } from "@/server/auth";

/**
 * Start Google OAuth via Appwrite's OAuth2 *token* flow, mirroring the GitHub
 * route: mint the provider authorization URL server-side and redirect to it.
 * Appwrite then redirects to /auth/callback with userId+secret appended,
 * which /api/auth/oauth/session exchanges for a session cookie.
 * The Google provider is configured in Appwrite (Auth → Social providers).
 *
 * `?link=1` (from Settings → Linked accounts) attaches the Google identity to
 * the signed-in profile via a short-lived cookie instead of signing into a
 * duplicate account.
 */
export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  const link = new URL(req.url).searchParams.get("link") === "1";
  try {
    const account = new Account(new Client().setEndpoint(ENDPOINT).setProject(PROJECT_ID));
    const url = await account.createOAuth2Token({
      provider: OAuthProvider.Google,
      success: `${origin}/auth/callback`,
      failure: `${origin}/login?error=oauth`,
      scopes: ["email", "profile"],
    });
    const res = NextResponse.redirect(url, 302);
    if (link) {
      const viewer = await getCurrentUser().catch(() => null);
      if (viewer) {
        res.cookies.set("ustedev_oauth_link", `google:${viewer.$id}`, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 600,
        });
      }
    }
    return res;
  } catch (e) {
    console.error("[oauth-google] createOAuth2Token failed:", e);
    return NextResponse.redirect(`${origin}/login?error=oauth`, 302);
  }
}
