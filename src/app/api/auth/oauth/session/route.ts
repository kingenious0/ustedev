import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { Query } from "node-appwrite";
import { getAccount, setSessionCookie, errorResponse, HttpError } from "@/server/auth";
import { tables, usersAdmin } from "@/server/appwrite";
import { getUserById, getUserByLinkedGithubAccountId, getUserByLinkedGoogleAccountId } from "@/server/repos";
import { ENDPOINT, PROJECT_ID } from "@/server/generated/appwrite/constants";
import type { Users } from "@/server/generated/appwrite/types";

async function fetchGithubEnrichment(providerUid: string): Promise<{ avatar: string; bio: string; skills: string[]; name: string }> {
  const empty = { avatar: "", bio: "", skills: [] as string[], name: "" };
  if (!providerUid) return empty;
  try {
    const headers = { accept: "application/vnd.github+json", "user-agent": "UsteDev" };
    const profileRes = await fetch(`https://api.github.com/user/${encodeURIComponent(providerUid)}`, { headers }).catch(() => null);
    if (!profileRes?.ok) return empty;
    const profile = (await profileRes.json().catch(() => ({}))) as { login?: string; avatar_url?: string; bio?: string | null; name?: string | null };
    const avatar = typeof profile.avatar_url === "string" && profile.avatar_url.startsWith("https://avatars.githubusercontent.com/") ? profile.avatar_url : "";
    const bio = typeof profile.bio === "string" ? profile.bio.slice(0, 160) : "";
    const name = typeof profile.name === "string" ? profile.name.trim() : "";
    let skills: string[] = [];
    if (profile.login) {
      const reposRes = await fetch(`https://api.github.com/users/${encodeURIComponent(profile.login)}/repos?per_page=100&sort=updated`, { headers }).catch(() => null);
      if (reposRes?.ok) {
        const repos = (await reposRes.json().catch(() => [])) as Array<{ language?: string | null }>;
        const counts = new Map<string, number>();
        for (const r of repos) if (r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
        skills = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([lang]) => lang);
      }
    }
    return { avatar, bio, skills, name };
  } catch {
    return empty;
  }
}

async function linkGithubToCanonical(canonical: Users, oauthAccountId: string): Promise<void> {
  const identities = await usersAdmin.listIdentities({ queries: [Query.equal("userId", oauthAccountId)] }).catch(() => null) as unknown as { identities?: Array<Record<string, unknown>> } | null;
  const gh = (identities?.identities ?? []).find((i) => String(i.providerId ?? i.provider ?? "").toLowerCase().includes("github"));
  const providerUid = gh ? String(gh.providerUid ?? gh.providerUserId ?? "") : "";
  const patch: Record<string, unknown> = { linked_github_account_id: oauthAccountId };
  if (providerUid) {
    const enr = await fetchGithubEnrichment(providerUid);
    if (enr.avatar && !canonical.avatar_url) patch.avatar_url = enr.avatar;
    if (enr.bio && !canonical.bio?.trim()) patch.bio = enr.bio;
    if (enr.skills.length && !(canonical.skills?.length)) patch.skills = enr.skills;
    if (enr.name && !canonical.display_name?.trim()) patch.display_name = enr.name.slice(0, 64);
  }
  await tables.users.update(canonical.$id, patch as never);
}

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
    if (!secret) throw new HttpError(401, "Sign-in didn't go through.");

    const account = await getAccount(secret).catch(() => null);
    if (!account?.$id) {
      const probe = await fetch(`${ENDPOINT.replace(/\/$/, "")}/account`, {
        headers: { "x-appwrite-project": PROJECT_ID, "x-appwrite-session": secret },
      }).catch(() => null);
      const probeBody = (await probe?.json().catch(() => ({}))) as { type?: string; message?: string };
      console.error(`[oauth-session] post-exchange account probe status=${probe?.status ?? "fetch-error"} type=${probeBody.type ?? ""} message=${(probeBody.message ?? "").slice(0, 160)}`);
      throw new HttpError(401, "Sign-in didn't go through.");
    }

    // Link mode: a signed-in user started this flow from Settings — attach
    // the OAuth identity to THAT profile instead of signing into the
    // duplicate OAuth account. Cookie is "<provider>:<userId>" (legacy
    // bare userId values are GitHub). Existing session cookie stays untouched.
    const cookieStore = await cookies();
    const linkCookie = cookieStore.get("ustedev_oauth_link")?.value ?? "";
    if (linkCookie) {
      cookieStore.delete("ustedev_oauth_link");
      const [maybeProvider, maybeUserId] = linkCookie.includes(":") ? linkCookie.split(":", 2) : ["github", linkCookie];
      const provider = maybeProvider === "google" ? "google" : "github";
      const canonical = await getUserById(maybeUserId).catch(() => null);
      if (!canonical) return NextResponse.json({ redirectTo: "/settings?link=error" });
      try {
        if (provider === "google") {
          await tables.users.update(canonical.$id, { linked_google_account_id: account.$id } as never);
        } else {
          await linkGithubToCanonical(canonical, account.$id);
        }
        console.error(`[oauth-session] linked ${provider} -> user ${canonical.$id.slice(0, 6)}`);
        return NextResponse.json({ redirectTo: `/settings?linked=${provider}` });
      } catch (e) {
        console.error("[oauth-session] linking failed:", e);
        return NextResponse.json({ redirectTo: "/settings?link=error" });
      }
    }

    let existing = await getUserById(account.$id).catch(() => null);
    if (!existing) {
      // Previously linked OAuth identity (GitHub or Google): route to the
      // canonical profile by minting a session for it server-side.
      const linked =
        (await getUserByLinkedGithubAccountId(account.$id).catch(() => null)) ??
        (await getUserByLinkedGoogleAccountId(account.$id).catch(() => null));
      if (linked) {
        const sess = (await usersAdmin.createSession(linked.$id).catch(() => null)) as unknown as { secret?: string } | null;
        if (sess?.secret) {
          secret = sess.secret;
          existing = linked;
        }
      }
    }

    await setSessionCookie(secret);
    console.error(`[oauth-session] success account=${String(account.$id).slice(0, 6)} existing=${!!existing}`);
    return NextResponse.json({ redirectTo: existing ? "/" : "/signup/complete" });
  } catch (e) {
    return errorResponse(e);
  }
}
