import { NextResponse } from "next/server";
import { Account, Client, OAuthProvider } from "node-appwrite";
import { ENDPOINT, PROJECT_ID } from "@/server/generated/appwrite/constants";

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
  try {
    const account = new Account(new Client().setEndpoint(ENDPOINT).setProject(PROJECT_ID));
    const url = await account.createOAuth2Token({
      provider: OAuthProvider.Github,
      success: `${origin}/auth/callback`,
      failure: `${origin}/login?error=oauth`,
      scopes: ["user:email"],
    });
    return NextResponse.redirect(url, 302);
  } catch (e) {
    console.error("[oauth-github] createOAuth2Token failed:", e);
    return NextResponse.redirect(`${origin}/login?error=oauth`, 302);
  }
}
