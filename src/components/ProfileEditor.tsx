"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { parseTags } from "@/lib/format";
import { useAutoResize } from "@/lib/useAutoResize";
import { Field, inputCls, textareaCls } from "./ui";
import { LogoMark } from "./Logo";

export function ProfileEditor({ bio, skills, isOpen }: { bio: string; skills: string[]; isOpen: boolean }) {
  const router = useRouter();
  const [bioVal, setBioVal] = useState(bio);
  const [skillsVal, setSkillsVal] = useState(skills.join(", "));
  const [openVal, setOpenVal] = useState(isOpen);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const bioRef = useAutoResize(bioVal);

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
    <form onSubmit={save} id="edit" className="bg-surface border border-line rounded-card p-4 mt-6 flex flex-col gap-5">
      <h2 className="font-semibold text-tx-strong text-[15px]">Edit profile</h2>
      <Field label="Avatar" htmlFor="p-avatar" helper="PNG, JPG or WebP, up to 2 MB. Shown round; otherwise your initial is used.">
        <input id="p-avatar" type="file" accept="image/png,image/jpeg,image/webp" disabled={avatarBusy} onChange={(e) => uploadAvatar(e.target.files?.[0] ?? null)} className="text-[13.5px] text-tx-body" />
        {avatarBusy && <span className="font-mono text-[12px] text-tx-meta ml-2">uploading...</span>}
      </Field>
      <Field label="Bio" htmlFor="p-bio">
        <textarea id="p-bio" ref={bioRef} value={bioVal} onChange={(e) => setBioVal(e.target.value)} rows={3} placeholder="Final-year CS. Builds for campus first." className={`${textareaCls} min-h-[100px] sm:min-h-[120px]`} maxLength={500} />
      </Field>
      <Field label="Skills" htmlFor="p-skills" helper="Separate with commas.">
        <input id="p-skills" value={skillsVal} onChange={(e) => setSkillsVal(e.target.value)} placeholder="typescript, react native, postgres" className={inputCls} />
      </Field>
      <label className="flex items-center gap-2.5 cursor-pointer w-fit min-h-[44px]">
        <input type="checkbox" checked={openVal} onChange={(e) => setOpenVal(e.target.checked)} className="accent-[#f0b43c] w-4 h-4" />
        <span className="text-[14px] text-tx-primary">Open to collaborate</span>
      </label>
      {error && <p className="text-[13px]" style={{ color: "var(--badge-error-text)" }}>{error}</p>}
      <div className="flex items-center gap-3">
        <button type="submit" disabled={busy} className="bg-accent text-on-accent font-semibold text-[14px] px-4 py-2 rounded-btn min-h-[40px] disabled:opacity-50 hover:brightness-110 transition duration-state">
          {busy ? "Saving..." : "Save changes"}
        </button>
        {saved && (
          <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-tx-meta">
            <LogoMark height={18} /> Saved.
          </span>
        )}
      </div>
    </form>
  );
}
