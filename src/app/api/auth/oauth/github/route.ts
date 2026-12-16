import { NextResponse } from "next/server";
import { ENDPOINT, PROJECT_ID } from "@/server/generated/appwrite/constants";

/**
 * Start GitHub OAuth via Appwrite: redirects the browser to Appwrite's
 * OAuth2 endpoint, which forwards to GitHub and returns to
 * /api/auth/oauth/callback with the new session id.
 * The GitHub provider must be enabled in the Appwrite console
 * (Auth → Settings → OAuth2 providers: GitHub client id/secret from a
 * GitHub OAuth app whose callback URL is the Appwrite callback shown there).
 */
export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  // Appwrite appends credentials to the URL fragment too, which never reaches
  // a server route — land on the client callback page instead.
  const success = encodeURIComponent(`${origin}/auth/callback`);
  const failure = encodeURIComponent(`${origin}/login?error=oauth`);
  const url = `${ENDPOINT.replace(/\/$/, "")}/account/sessions/oauth2/github?project=${PROJECT_ID}&success=${success}&failure=${failure}`;
  return NextResponse.redirect(url, 302);
}
