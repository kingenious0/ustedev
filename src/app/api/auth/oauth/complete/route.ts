import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionSecret, getAccount, errorResponse, HttpError } from "@/server/auth";
import { Query } from "node-appwrite";
import { tables, usersAdmin } from "@/server/appwrite";
import { getUserById, getUserByUsername, getUserByStudentId } from "@/server/repos";
import { USERNAME_RE, STUDENT_ID_RE, isUstedStudentIdFormat } from "@/lib/validation";
import { currentUserPayload } from "@/server/serialize";

const schema = z.object({
  username: z.string().transform((s) => s.trim().toLowerCase()).pipe(z.string().regex(USERNAME_RE)),
  student_id: z.string().regex(STUDENT_ID_RE),
});

/**
 * Finish an OAuth signup: the Appwrite account already exists (session
 * cookie set by the callback); here we create the matching users row with
 * the chosen username + index number. Verified badge follows the same
 * format rule as password signup.
 */
export async function POST(req: Request) {
  try {
    const secret = await getSessionSecret();
    if (!secret) throw new HttpError(401, "Sign in with GitHub first.");
    const account = await getAccount(secret).catch(() => null);
    if (!account?.$id) throw new HttpError(401, "That GitHub sign-in session expired. Try again.");

    const existing = await getUserById(account.$id);
    if (existing) return NextResponse.json({ user: currentUserPayload(existing) });

    const body = schema.parse(await req.json());
    const username = body.username;
    if (await getUserByUsername(username)) throw new HttpError(409, "That username is taken.");
    if (await getUserByStudentId(body.student_id)) throw new HttpError(409, "That index number is already registered.");

    // Best-effort GitHub profile enrichment (public profile by numeric id):
    // avatar + bio + top languages become the new profile's defaults.
    let ghAvatar = "";
    let ghBio = "";
    let ghSkills: string[] = [];
    let ghName = "";
    try {
      const identities = await usersAdmin.listIdentities({ queries: [Query.equal("userId", account.$id)] }).catch(() => null) as unknown as { identities?: Array<Record<string, unknown>> } | null;
      const gh = (identities?.identities ?? []).find((i) => String(i.providerId ?? i.provider ?? "").toLowerCase().includes("github"));
      const ghUid = gh ? String(gh.providerUid ?? gh.providerUserId ?? "") : "";
      if (ghUid) {
        const headers = { accept: "application/vnd.github+json", "user-agent": "UsteDev" };
        const profileRes = await fetch(`https://api.github.com/user/${encodeURIComponent(ghUid)}`, { headers }).catch(() => null);
        if (profileRes?.ok) {
          const profile = (await profileRes.json().catch(() => ({}))) as { login?: string; avatar_url?: string; bio?: string | null; name?: string | null };
          if (typeof profile.avatar_url === "string" && profile.avatar_url.startsWith("https://avatars.githubusercontent.com/")) ghAvatar = profile.avatar_url;
          if (typeof profile.bio === "string") ghBio = profile.bio.slice(0, 160);
          if (typeof profile.name === "string" && profile.name.trim()) ghName = profile.name.trim();
          if (profile.login) {
            const reposRes = await fetch(`https://api.github.com/users/${encodeURIComponent(profile.login)}/repos?per_page=100&sort=updated`, { headers }).catch(() => null);
            if (reposRes?.ok) {
              const repos = (await reposRes.json().catch(() => [])) as Array<{ language?: string | null }>;
              const counts = new Map<string, number>();
              for (const r of repos) if (r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
              ghSkills = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([lang]) => lang);
            }
          }
        }
      }
    } catch { /* enrichment is best-effort */ }

    const user = await tables.users.create({
      username,
      username_lower: username.toLowerCase(),
      student_id: body.student_id,
      phone: null,
      phone_verified: true,
      avatar_url: ghAvatar,
      avatar_file_id: "",
      bio: ghBio,
      skills: ghSkills,
      display_name: (typeof account.name === "string" && account.name.trim() ? account.name : ghName).slice(0, 64),
      is_usted_verified: isUstedStudentIdFormat(body.student_id),
      role: process.env.FIRST_ADMIN_USERNAME?.toLowerCase() === username.toLowerCase() ? ("admin" as never) : ("user" as never),
      is_open_to_collab: false,
      follower_count: 0,
      post_count: 0,
    } as never, { rowId: account.$id });
    return NextResponse.json({ user: currentUserPayload(user as never) });
  } catch (e) {
    return errorResponse(e);
  }
}
