import { NextResponse } from "next/server";
import { Account, Client, OAuthProvider } from "node-appwrite";
import { ENDPOINT, PROJECT_ID } from "@/server/generated/appwrite/constants";

/**
 * Start Google OAuth via Appwrite's OAuth2 *token* flow, mirroring the GitHub
 * route: mint the provider authorization URL server-side and redirect to it.
 * Appwrite then redirects to /auth/callback with userId+secret appended,
 * which /api/auth/oauth/session exchanges for a session cookie.
 * The Google provider must be enabled in the Appwrite console
 * (Auth → Social providers) with its OAuth client id/secret.
 *
 * Account linking is GitHub-only today, so this route has no `link` mode:
 * an existing password user signing in with Google would get a duplicate
 * profile. The auth pages say so.
 */
export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  try {
    const account = new Account(new Client().setEndpoint(ENDPOINT).setProject(PROJECT_ID));
    const url = await account.createOAuth2Token({
      provider: OAuthProvider.Google,
      success: `${origin}/auth/callback`,
      failure: `${origin}/login?error=oauth`,
      scopes: ["email", "profile"],
    });
    return NextResponse.redirect(url, 302);
  } catch (e) {
    console.error("[oauth-google] createOAuth2Token failed:", e);
    return NextResponse.redirect(`${origin}/login?error=oauth`, 302);
  }
}
