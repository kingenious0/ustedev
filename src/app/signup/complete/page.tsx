import { redirect } from "next/navigation";
import { getSessionSecret, getAccount } from "@/server/auth";
import { getUserById } from "@/server/repos";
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
  const suggested = name.toLowerCase().replace(/[^a-z0-9_]/g, "_").replace(/_+/g, "_").replace(/^_+|_+$/g, "").slice(0, 20);
  const suggestedUsername = /^[a-z0-9_]{3,20}$/.test(suggested) ? suggested : "";

  return (
    <AuthShell>
      <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-tx-strong mt-3.5">Finish your account</h1>
      <p className="text-[14.5px] text-tx-body mt-1">
        Signed in with GitHub{name ? ` as ${name}` : ""}. Pick your UsteDev username and add your index number to finish.
      </p>
      <CompleteSignupForm suggestedUsername={suggestedUsername} />
    </AuthShell>
  );
}
