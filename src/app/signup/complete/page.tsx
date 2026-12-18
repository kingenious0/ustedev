import { redirect } from "next/navigation";
import { getSessionSecret, getAccount } from "@/server/auth";
import { getUserById, getUserByUsername } from "@/server/repos";
import { Query } from "node-appwrite";
import { usersAdmin } from "@/server/appwrite";
import { AuthShell } from "@/components/AuthShell";
import { CompleteSignupForm } from "./CompleteForm";

export const dynamic = "force-dynamic";

/**
 * Post-OAuth completion: the GitHub account exists and the session cookie
 * is set, but there is no users row yet. Collect username + index number
 * (same rules as password signup, Verified badge included).
 */
export default async function CompleteSignupPage() {
  const secret = await getSessionSecret();
  if (!secret) { console.error("[oauth-complete] no session cookie"); redirect("/login"); }
  const account = await getAccount(secret).catch(() => null);
  if (!account?.$id) { console.error("[oauth-complete] session cookie present but account invalid"); redirect("/login"); }
  console.error(`[oauth-complete] account ok=${String(account.$id).slice(0, 6)}`);
  const existing = await getUserById(account.$id).catch(() => null);
  if (existing) redirect("/");

  const name = typeof account.name === "string" ? account.name : "";
  const fromName = name.toLowerCase().replace(/[^a-z0-9_]/g, "_").replace(/_+/g, "_").replace(/^_+|_+$/g, "").slice(0, 20);
  let suggestedUsername = /^[a-z0-9_]{3,20}$/.test(fromName) ? fromName : "";
  // Prefer the GitHub login as the suggested username when it's free.
  try {
    const identities = await usersAdmin.listIdentities({ queries: [Query.equal("userId", account.$id)] }).catch(() => null) as unknown as { identities?: Array<Record<string, unknown>> } | null;
    const gh = (identities?.identities ?? []).find((i) => String(i.providerId ?? i.provider ?? "").toLowerCase().includes("github"));
    const ghUid = gh ? String(gh.providerUid ?? gh.providerUserId ?? "") : "";
    if (ghUid) {
      const res = await fetch(`https://api.github.com/user/${encodeURIComponent(ghUid)}`, { headers: { accept: "application/vnd.github+json", "user-agent": "UsteDev" } }).catch(() => null);
      if (res?.ok) {
        const profile = (await res.json().catch(() => ({}))) as { login?: string };
        const login = (profile.login ?? "").toLowerCase().slice(0, 20);
        if (/^[a-z0-9_]{3,20}$/.test(login) && !(await getUserByUsername(login).catch(() => null))) suggestedUsername = login;
      }
    }
  } catch { /* suggestion is best-effort */ }

  return (
    <AuthShell>
      <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-tx-strong mt-3.5">Finish your account</h1>
      <p className="text-[14.5px] text-tx-body mt-1">
        Signed in{name ? ` as ${name}` : ""}. Pick your UsteDev username and add your index number to finish.
      </p>
      <p className="text-[13px] leading-[19px] text-tx-meta mt-3">
        Already have a UsteDev account?{" "}
        <a href="/login" className="text-accent hover:brightness-110 transition duration-state">Sign in with email instead</a>
        {" "}— then link Google or GitHub from Settings so this never asks again.
      </p>
      <CompleteSignupForm suggestedUsername={suggestedUsername} />
    </AuthShell>
  );
}
