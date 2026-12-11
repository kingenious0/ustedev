"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { parseTags } from "@/lib/format";

const inputCls = "w-full bg-transparent border-0 border-b border-border-hairline focus:border-accent focus:ring-0 focus:outline-none py-2 px-0 text-[13px] leading-[20px] text-text-primary placeholder:text-text-faint transition-colors duration-state-change ease-state-change";
const labelCls = "block font-label text-label-md tracking-wide text-text-meta mb-1";

export function ProfileEditor({ bio, skills, isOpen }: { bio: string; skills: string[]; isOpen: boolean }) {
  const router = useRouter();
  const [bioVal, setBioVal] = useState(bio);
  const [skillsVal, setSkillsVal] = useState(skills.join(", "));
  const [openVal, setOpenVal] = useState(isOpen);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ bio: bioVal.trim(), skills: parseTags(skillsVal), is_open_to_collab: openVal }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not save."); return; }
      setSaved(true);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function uploadAvatar(file: File | null) {
    if (!file) return;
    setAvatarBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/avatar", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not upload that image."); return; }
      router.refresh();
    } finally {
      setAvatarBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-lg border border-border-hairline p-lg mt-xl">
      <div className="font-label text-label-sm text-text-faint">EDIT PROFILE</div>
      <div>
        <span className={labelCls}>Avatar</span>
        <input type="file" accept="image/png,image/jpeg,image/webp" disabled={avatarBusy} onChange={(e) => uploadAvatar(e.target.files?.[0] ?? null)} className="font-label text-label-md text-text-meta" />
        {avatarBusy && <span className="font-label text-label-md text-text-faint ml-sm">uploading...</span>}
      </div>
      <div>
        <label className={labelCls} htmlFor="p-bio">Bio</label>
        <textarea id="p-bio" value={bioVal} onChange={(e) => setBioVal(e.target.value)} rows={3} placeholder="final-year cs. builds for campus first." className={`${inputCls} resize-y`} maxLength={500} />
      </div>
      <div>
        <label className={labelCls} htmlFor="p-skills">Skills</label>
        <input id="p-skills" value={skillsVal} onChange={(e) => setSkillsVal(e.target.value)} placeholder="typescript, react native, postgres" className={inputCls} />
        <p className="font-label text-label-sm text-text-faint mt-sm">Separate with commas.</p>
      </div>
      <label className="flex items-center gap-sm cursor-pointer w-fit">
        <input type="checkbox" checked={openVal} onChange={(e) => setOpenVal(e.target.checked)} className="accent-[#e8b44a] w-4 h-4" />
        <span className="font-label text-label-md text-text-secondary">Open to collaborate</span>
      </label>
      {error && <p className="font-label text-label-md text-danger">{error}</p>}
      <div className="flex items-center gap-md">
        <button type="submit" disabled={busy} className="bg-accent text-on-accent font-label text-label-md px-lg py-2 disabled:bg-surface-container disabled:text-text-faint transition-colors duration-state-change ease-state-change">
          {busy ? "Saving..." : "Save"}
        </button>
        {saved && <span className="font-label text-label-md text-text-meta">Saved.</span>}
      </div>
    </form>
  );
}
