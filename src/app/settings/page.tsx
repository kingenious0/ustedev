import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { ProfileEditor } from "@/components/ProfileEditor";
import { SettingsPhone, SignOutButton } from "@/components/SettingsPhone";
import { maskPhone } from "@/server/otp";
import { Avatar } from "@/components/Avatar";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const viewer = await getCurrentUser();
  if (!viewer) redirect("/login");

  return (
    <div className="max-w-[640px]">
      <h1 className="text-page-title text-tx-strong">Settings</h1>
      <p className="text-[14.5px] text-tx-body mt-1 mb-[18px]">Your profile, phone, and account.</p>

      <div className="flex items-center gap-3.5 mb-5">
        <Avatar username={viewer.username} url={viewer.avatar_url} size={44} />
        <div>
          <p className="text-tx-strong font-semibold text-[16px] leading-[22px]">{viewer.username}</p>
          <p className="font-mono text-[12px] text-tx-meta">@{viewer.username}{viewer.role === "admin" ? " · admin" : ""}</p>
        </div>
        <span className="ml-auto"><SignOutButton /></span>
      </div>

      <div className="flex flex-col gap-4">
        <SettingsPhone maskedPhone={viewer.phone ? maskPhone(viewer.phone) : null} verified={!!viewer.phone_verified} />
        <ProfileEditor bio={viewer.bio ?? ""} skills={viewer.skills ?? []} isOpen={!!viewer.is_open_to_collab} />
      </div>
    </div>
  );
}
