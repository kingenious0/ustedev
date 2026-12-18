import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { ProfileEditor } from "@/components/ProfileEditor";
import { SignOutButton } from "@/components/SignOutButton";
import { ChangePasswordForm, DeleteAccountForm, NotificationPrefsForm } from "@/components/AccountForms";
import { Avatar } from "@/components/Avatar";
import { Card, Field, inputCls, RoleBadge } from "@/components/ui";
import { GithubAuthButton, GoogleAuthButton } from "@/components/AuthShell";
import { DisconnectGithubButton } from "@/components/GithubLink";

export const dynamic = "force-dynamic";

export const metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ linked?: string; link?: string }> }) {
  const viewer = await getCurrentUser();
  if (!viewer) redirect("/login");
  const sp = await searchParams;
  const githubLinked = !!viewer.linked_github_account_id;
  const googleLinked = !!viewer.linked_google_account_id;

  return (
    <div className="max-w-[640px]">
      <h1 className="text-page-title text-tx-strong">Settings</h1>
      <p className="text-[14.5px] text-tx-body mt-1 mb-[18px]">Your profile and account.</p>

      <div className="flex items-center gap-3.5 mb-5">
        <Avatar username={viewer.username} url={viewer.avatar_url} size={44} />
        <div className="min-w-0">
          <p className="flex items-center gap-2 flex-wrap text-tx-strong font-semibold text-[16px] leading-[22px]">
            {viewer.username}
            <RoleBadge isFounder={viewer.is_founder} isAdmin={viewer.role === "admin"} />
          </p>
          <p className="font-mono text-[12px] text-tx-meta">@{viewer.username}</p>
        </div>
        <span className="ml-auto shrink-0"><SignOutButton /></span>
      </div>

      <div className="flex flex-col gap-4">
        {(sp.linked === "github" || sp.linked === "google") && (
          <p className="text-[13.5px] px-4 py-3 rounded-btn border border-line" style={{ color: "var(--badge-shipped-text)" }} role="status">
            {sp.linked === "github" ? "GitHub" : "Google"} linked to this profile. Signing in with {sp.linked === "github" ? "GitHub" : "Google"} will land you here.
          </p>
        )}
        {sp.link === "error" && (
          <p className="text-[13.5px] px-4 py-3 rounded-btn border border-line" style={{ color: "var(--badge-error-text)" }} role="alert">
            Linking didn’t go through. Try again from this page.
          </p>
        )}

        <Card className="p-4">
          <h2 className="font-semibold text-tx-strong text-[15px] mb-1.5">Linked accounts</h2>
          <p className="text-[13.5px] text-tx-meta leading-[20px]">
            Link Google or GitHub to sign in with one tap. Your existing name, posts and followers stay put.
          </p>

          <div className="mt-3.5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3 flex-wrap border border-line rounded-btn px-3.5 py-3">
              <div className="min-w-0">
                <p className="text-[14px] font-medium text-tx-primary">Google</p>
                <p className="text-[12.5px] text-tx-meta">{googleLinked ? "Linked to this profile." : "Not linked."}</p>
              </div>
              <div className="shrink-0 max-w-[320px]">
                {googleLinked ? (
                  <DisconnectGithubButton provider="google" />
                ) : (
                  <GoogleAuthButton label="Link Google account" href="/api/auth/oauth/google?link=1" />
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 flex-wrap border border-line rounded-btn px-3.5 py-3">
              <div className="min-w-0">
                <p className="text-[14px] font-medium text-tx-primary">GitHub</p>
                <p className="text-[12.5px] text-tx-meta">{githubLinked ? "Linked to this profile. Empty profile fields are filled from GitHub." : "Not linked."}</p>
              </div>
              <div className="shrink-0 max-w-[320px]">
                {githubLinked ? (
                  <DisconnectGithubButton />
                ) : (
                  <GithubAuthButton label="Link GitHub account" href="/api/auth/oauth/github?link=1" />
                )}
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <h2 className="font-semibold text-tx-strong text-[15px] mb-4">Account</h2>
          <div className="grid sm:grid-cols-2 gap-4 max-w-[560px]">
            <Field label="Username" htmlFor="set-username" helper="Your handle. Shown next to everything you post.">
              <input id="set-username" value={viewer.username} readOnly aria-readonly="true" className={inputCls + " opacity-70 cursor-not-allowed"} />
            </Field>
            <Field label="Student ID (index number)" htmlFor="set-student" helper="Confirms you're a student. Never shown publicly, can't be changed.">
              <input id="set-student" value={viewer.student_id} readOnly aria-readonly="true" className={inputCls + " opacity-70 cursor-not-allowed"} />
            </Field>
          </div>
        </Card>

        <ChangePasswordForm />

        <NotificationPrefsForm
          initialNotifySecrets={viewer.notify_secrets ?? true}
          initialNotifyCommunityPosts={viewer.notify_community_posts ?? true}
        />

        <ProfileEditor
          initial={{
            displayName: viewer.display_name ?? "",
            bio: viewer.bio ?? "",
            skills: viewer.skills ?? [],
            isOpen: !!viewer.is_open_to_collab,
            lookingFor: viewer.looking_for ?? "",
            github: viewer.github_username ?? "",
            portfolio: viewer.portfolio_url ?? "",
            pinnedPostId: viewer.pinned_post_id ?? "",
            avatarUrl: viewer.avatar_url ?? "",
            bannerUrl: viewer.banner_url ?? "",
            flairLevel: viewer.flair_level ?? "",
            flairDept: viewer.flair_dept ?? "",
          }}
          projects={[]}
        />

        <DeleteAccountForm />
      </div>
    </div>
  );
}
