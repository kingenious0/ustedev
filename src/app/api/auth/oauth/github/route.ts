import { NextResponse } from "next/server";
import { Account, Client, OAuthProvider } from "node-appwrite";
import { ENDPOINT, PROJECT_ID } from "@/server/generated/appwrite/constants";
import { getCurrentUser } from "@/server/auth";

/**
 * Start GitHub OAuth via Appwrite's OAuth2 *token* flow: mint the provider
 * authorization URL server-side and redirect to it. Appwrite then redirects
 * to /auth/callback (client page) with userId+secret appended, which we
 * exchange for a session in /api/auth/oauth/session.
 * (The legacy sessions/oauth2 redirect sets a cross-site cookie and lands
 * bare — unusable for our server-side cookie auth. Verified by trace.)
 * The GitHub provider must be enabled in the Appwrite console
 * (Auth → Social providers) with its OAuth app client id/secret.
 */
export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  const link = new URL(req.url).searchParams.get("link") === "1";
  try {
    const account = new Account(new Client().setEndpoint(ENDPOINT).setProject(PROJECT_ID));
    const url = await account.createOAuth2Token({
      provider: OAuthProvider.Github,
      success: `${origin}/auth/callback`,
      failure: `${origin}/login?error=oauth`,
      scopes: ["user:email"],
    });
    const res = NextResponse.redirect(url, 302);
    if (link) {
      // Remember which signed-in profile this OAuth flow should link to.
      const viewer = await getCurrentUser().catch(() => null);
      if (viewer) {
        // "<provider>:<userId>" so the session route knows which column to link.
        res.cookies.set("ustedev_oauth_link", `github:${viewer.$id}`, {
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
    console.error("[oauth-github] createOAuth2Token failed:", e);
    return NextResponse.redirect(`${origin}/login?error=oauth`, 302);
  }
}
