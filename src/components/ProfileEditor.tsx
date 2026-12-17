"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAutoResize } from "@/lib/useAutoResize";
import { Avatar } from "./Avatar";
import { Field, inputCls, textareaCls } from "./ui";
import { Icon } from "./icons";

export interface ProfileDraft {
  displayName: string;
  bio: string;
  skills: string[];
  isOpen: boolean;
  lookingFor: string;
  github: string;
  portfolio: string;
  pinnedPostId: string;
  avatarUrl: string;
  bannerUrl: string;
  flairLevel: string;
  flairDept: string;
}

const MAX_SKILLS = 12;
const MAX_BIO = 160;

/** Small trigger that opens the edit modal from anywhere (header, banner, pinned card). */
export function ProfileEditTrigger({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event("profile-edit-open"))}>
      {children}
    </button>
  );
}

export function ProfileEditor({
  initial,
  projects,
}: {
  initial: ProfileDraft;
  projects: { $id: string; title: string }[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [displayName, setDisplayName] = useState(initial.displayName);
  const [bio, setBio] = useState(initial.bio.slice(0, MAX_BIO));
  const [skills, setSkills] = useState<string[]>(initial.skills);
  const [skillInput, setSkillInput] = useState("");
  const [openToCollab, setOpenToCollab] = useState(initial.isOpen);
  const [lookingFor, setLookingFor] = useState(initial.lookingFor);
  const [flairLevel, setFlairLevel] = useState(initial.flairLevel);
  const [flairDept, setFlairDept] = useState(initial.flairDept);
  const [github, setGithub] = useState(initial.github);
  const [portfolio, setPortfolio] = useState(initial.portfolio);
  const [pinned, setPinned] = useState(initial.pinnedPostId);
  const [avatarUrl, setAvatarUrl] = useState(initial.avatarUrl);
  const [bannerUrl, setBannerUrl] = useState(initial.bannerUrl);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<"" | "banner" | "avatar">("");
  const [error, setError] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const bioRef = useAutoResize(bio);

  const close = useCallback(() => setOpen(false), []);

  // Re-sync drafts from the server values each time the modal opens.
  useEffect(() => {
    if (!open) return;
    setDisplayName(initial.displayName);
    setBio(initial.bio);
    setSkills(initial.skills);
    setOpenToCollab(initial.isOpen);
    setLookingFor(initial.lookingFor);
    setFlairLevel(initial.flairLevel);
    setFlairDept(initial.flairDept);
    setGithub(initial.github);
    setPortfolio(initial.portfolio);
    setPinned(initial.pinnedPostId);
    setAvatarUrl(initial.avatarUrl);
    setBannerUrl(initial.bannerUrl);
    setError("");
    const t = window.setTimeout(() => firstFieldRef.current?.focus(), 30);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Errors render in the pinned footer (always visible); scrollIntoView is a harmless belt-and-braces.
  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView({ block: "nearest" });
  }, [error]);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("profile-edit-open", onOpen);
    return () => window.removeEventListener("profile-edit-open", onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  async function upload(kind: "banner" | "avatar", file: File | null) {
    if (!file) return;
    setUploading(kind);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch(kind === "banner" ? "/api/banner" : "/api/avatar", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not upload that image."); return; }
      if (kind === "banner") setBannerUrl(data.banner_url ?? ""); else setAvatarUrl(data.avatar_url ?? "");
      router.refresh();
    } finally {
      setUploading("");
    }
  }

  async function remove(kind: "banner" | "avatar") {
    setUploading(kind);
    setError("");
    try {
      const res = await fetch(kind === "banner" ? "/api/banner" : "/api/avatar", { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not remove that image."); return; }
      if (kind === "banner") setBannerUrl(""); else setAvatarUrl("");
      router.refresh();
    } finally {
      setUploading("");
    }
  }

  function addSkill() {
    const next = skillInput.trim().toLowerCase().replace(/,$/, "");
    if (!next || skills.includes(next) || skills.length >= MAX_SKILLS) { setSkillInput(""); return; }
    setSkills([...skills, next]);
    setSkillInput("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      // Normalize the same way the API does, so "example.dev" or a full GitHub URL just works.
      const cleanGithub = github.trim().replace(/^@/, "").replace(/^https?:\/\/(www\.)?github\.com\//i, "").replace(/\/+$/, "");
      const rawPortfolio = portfolio.trim();
      const cleanPortfolio = !rawPortfolio || /^https?:\/\//i.test(rawPortfolio) ? rawPortfolio : `https://${rawPortfolio}`;
      setGithub(cleanGithub);
      setPortfolio(cleanPortfolio);
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          bio,
          skills,
          is_open_to_collab: openToCollab,
          display_name: displayName,
          github_username: cleanGithub,
          portfolio_url: cleanPortfolio,
          looking_for: lookingFor,
          pinned_post_id: pinned,
          flair_level: flairLevel,
          flair_dept: flairDept,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not save."); return; }
      close();
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center px-3 py-[5px] rounded-btn border border-line-input text-[13.5px] text-tx-body hover:text-tx-primary min-h-[36px] transition-colors duration-state"
      >
        Edit profile
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,.72)" }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}
        >
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-profile-title"
            className="w-full max-w-[540px] max-h-[85dvh] flex flex-col bg-surface border border-line rounded-card overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-line shrink-0 bg-surface">
              <h2 id="edit-profile-title" className="text-[16px] font-semibold text-tx-strong">Edit profile</h2>
              <button type="button" onClick={close} aria-label="Close" className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-btn text-tx-meta hover:text-tx-primary transition-colors duration-state">
                <Icon name="x" size={16} />
              </button>
            </div>

            <form id="pe-form" onSubmit={save} className="p-5 flex flex-col gap-4 overflow-y-auto flex-1 min-h-0">
              {/* Banner */}
              <div>
                <span className="block text-[13px] font-medium text-tx-primary mb-1.5">Cover banner</span>
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="w-full sm:w-36 h-16 rounded-btn overflow-hidden bg-inset border border-line flex items-center justify-center shrink-0">
                    {bannerUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={bannerUrl} alt="Banner preview" className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-mono text-[10.5px] text-tx-meta">No banner</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center justify-center px-3 min-h-[36px] rounded-btn border border-line-input text-[13px] text-tx-body hover:text-tx-primary cursor-pointer transition-colors duration-state">
                      {uploading === "banner" ? "Uploading..." : "Upload banner"}
                      <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={uploading !== ""} onChange={(e) => upload("banner", e.target.files?.[0] ?? null)} />
                    </label>
                    {bannerUrl && (
                      <button type="button" onClick={() => remove("banner")} disabled={uploading !== ""} className="text-[13px] text-tx-meta hover:text-tx-primary min-h-[36px] px-1 disabled:opacity-50">Remove</button>
                    )}
                  </div>
                </div>
                <p className="text-[12.5px] leading-[18px] text-tx-meta mt-1.5">Recommended 1200×320 (PNG, JPG or WebP, up to 2 MB).</p>
              </div>

              {/* Avatar */}
              <div>
                <span className="block text-[13px] font-medium text-tx-primary mb-1.5">Profile photo</span>
                <div className="flex items-center gap-3">
                  <Avatar username={initial.displayName || "user"} url={avatarUrl || undefined} size={56} />
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center justify-center px-3 min-h-[36px] rounded-btn border border-line-input text-[13px] text-tx-body hover:text-tx-primary cursor-pointer transition-colors duration-state">
                      {uploading === "avatar" ? "Uploading..." : "Upload photo"}
                      <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={uploading !== ""} onChange={(e) => upload("avatar", e.target.files?.[0] ?? null)} />
                    </label>
                    {avatarUrl && (
                      <button type="button" onClick={() => remove("avatar")} disabled={uploading !== ""} className="text-[13px] text-tx-meta hover:text-tx-primary min-h-[36px] px-1 disabled:opacity-50">Remove</button>
                    )}
                  </div>
                </div>
                <p className="text-[12.5px] leading-[18px] text-tx-meta mt-1.5">PNG, JPG or WebP, up to 2 MB. Shown round.</p>
              </div>

              <Field label="Display name" htmlFor="pe-name">
                <input ref={firstFieldRef} id="pe-name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={64} placeholder="Kwame Mensah" className={inputCls} />
              </Field>

              <div>
                <div className="flex items-baseline justify-between">
                  <label htmlFor="pe-bio" className="block text-[13px] font-medium text-tx-primary mb-1.5">Bio</label>
                  <span className={`font-mono text-[11px] tabular-nums ${bio.length >= MAX_BIO ? "text-accent" : "text-tx-meta"}`} aria-live="polite">{bio.length} / {MAX_BIO}</span>
                </div>
                <textarea
                  id="pe-bio"
                  ref={bioRef}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  maxLength={MAX_BIO}
                  rows={3}
                  placeholder="Final-year CS. Builds for campus first."
                  className={`${textareaCls} min-h-[100px] sm:min-h-[120px]`}
                />
                {bio.length > MAX_BIO && (
                  <p className="text-[12.5px] leading-[18px] text-tx-meta mt-1.5">Your saved bio is longer than the new {MAX_BIO}-character limit. It&apos;s kept as-is until you trim it.</p>
                )}
              </div>

              <div>
                <label htmlFor="pe-skill-add" className="block text-[13px] font-medium text-tx-primary mb-1.5">Skills</label>
                <div className="w-full min-h-[44px] box-border border border-line-input bg-canvas rounded-btn px-2 py-1.5 flex flex-wrap items-center gap-1.5 focus-within:border-accent transition-colors duration-state">
                  {skills.map((s) => (
                    <span key={s} className="inline-flex items-center gap-1 pl-2 pr-1 h-7 rounded-badge bg-raised border border-line text-[12.5px] text-tx-body">
                      {s}
                      <button type="button" aria-label={`Remove ${s}`} onClick={() => setSkills(skills.filter((x) => x !== s))} className="inline-flex items-center justify-center w-5 h-5 rounded-[4px] text-tx-meta hover:text-tx-primary hover:bg-surface">
                        <Icon name="x" size={12} />
                      </button>
                    </span>
                  ))}
                  <input
                    id="pe-skill-add"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addSkill(); }
                      else if (e.key === "Backspace" && !skillInput && skills.length > 0) setSkills(skills.slice(0, -1));
                    }}
                    onBlur={addSkill}
                    placeholder={skills.length === 0 ? "Add a skill" : ""}
                    disabled={skills.length >= MAX_SKILLS}
                    className="flex-1 min-w-[90px] bg-transparent border-0 text-[14px] text-tx-primary placeholder:text-tx-meta focus:outline-none disabled:opacity-50"
                  />
                </div>
                <p className="text-[12.5px] leading-[18px] text-tx-meta mt-1.5">Press Enter after each one. Up to {MAX_SKILLS}.</p>
              </div>

              <Field label="GitHub" htmlFor="pe-github">
                <div className="flex items-center w-full min-h-[44px] box-border border border-line-input bg-canvas rounded-btn focus-within:border-accent transition-colors duration-state">
                  <span className="pl-3.5 pr-1 font-mono text-[13.5px] text-tx-meta shrink-0">github.com/</span>
                  <input
                    id="pe-github"
                    value={github}
                    onChange={(e) => setGithub(e.target.value)}
                    onBlur={() => setGithub(github.trim().replace(/^@/, "").replace(/^https?:\/\/(www\.)?github\.com\//i, "").replace(/\/+$/, ""))}
                    maxLength={200}
                    placeholder="kingenious0"
                    className="flex-1 min-w-0 bg-transparent border-0 py-2.5 pr-3.5 text-[15px] text-tx-primary placeholder:text-tx-meta focus:outline-none"
                  />
                </div>
              </Field>

              <Field label="Portfolio URL" htmlFor="pe-portfolio" helper="A full URL or just your domain (example.dev) — https:// is added for you.">
                <input
                  id="pe-portfolio"
                  value={portfolio}
                  onChange={(e) => setPortfolio(e.target.value)}
                  onBlur={() => {
                    const t = portfolio.trim();
                    if (t && !/^https?:\/\//i.test(t)) setPortfolio(`https://${t}`);
                  }}
                  maxLength={500}
                  placeholder="your-site.dev"
                  inputMode="url"
                  className={inputCls}
                />
              </Field>

              <div className="flex items-center justify-between gap-3 min-h-[44px]">
                <span className="text-[14px] text-tx-primary">Open to collaborate</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={openToCollab}
                  aria-label="Open to collaborate"
                  onClick={() => setOpenToCollab((v) => !v)}
                  className={`relative w-10 h-5 rounded-full transition-colors duration-state ${openToCollab ? "bg-accent" : "bg-raised border border-line-input"}`}
                >
                  <span className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full transition-transform duration-state ${openToCollab ? "translate-x-[22px] bg-on-accent" : "translate-x-0.5 bg-tx-meta"}`} />
                </button>
              </div>

              <Field label="Looking for" htmlFor="pe-looking" helper="Shown in the collaborate pill. Optional.">
                <input id="pe-looking" value={lookingFor} onChange={(e) => setLookingFor(e.target.value)} maxLength={128} placeholder="Expo dev for a shuttle tracker" className={inputCls} />
              </Field>

              <div className="flex gap-3 flex-wrap">
                <Field label="Level" htmlFor="pe-flair-level" helper="Shown next to your name. Optional.">
                  <select id="pe-flair-level" value={flairLevel} onChange={(e) => setFlairLevel(e.target.value)} className={`${inputCls} w-[150px]`}>
                    <option value="">None</option>
                    <option value="L100">L100</option>
                    <option value="L200">L200</option>
                    <option value="L300">L300</option>
                    <option value="L400">L400</option>
                    <option value="Final Year">Final Year</option>
                    <option value="Alumni">Alumni</option>
                  </select>
                </Field>
                <Field label="Department" htmlFor="pe-flair-dept">
                  <select id="pe-flair-dept" value={flairDept} onChange={(e) => setFlairDept(e.target.value)} className={`${inputCls} w-[170px]`}>
                    <option value="">None</option>
                    <option value="CS">CS</option>
                    <option value="IT">IT</option>
                    <option value="SE">SE</option>
                    <option value="Data Science">Data Science</option>
                    <option value="Computer Engineering">Computer Engineering</option>
                  </select>
                </Field>
              </div>

              <Field label="Pinned project" htmlFor="pe-pinned" helper="One of your projects, pinned to the top of your profile.">
                <select id="pe-pinned" value={pinned} onChange={(e) => setPinned(e.target.value)} className={inputCls}>
                  <option value="">None</option>
                  {projects.map((p) => <option key={p.$id} value={p.$id}>{p.title}</option>)}
                </select>
              </Field>

              <p className="text-[12px] leading-[18px] text-tx-meta border-t border-line pt-3">Your index number and phone number are never shown on your profile.</p>
            </form>

            {/* Pinned footer: Save stays visible while the form scrolls (mobile keyboards bury the old bottom row). */}
            <div className="shrink-0 border-t border-line bg-surface px-5 pt-3" style={{ paddingBottom: "calc(12px + env(safe-area-inset-bottom, 0px))" }}>
              {error && <p ref={errorRef} className="text-[13px] mb-2" style={{ color: "var(--badge-error-text)" }} role="alert">{error}</p>}
              <div className="flex items-center justify-end gap-2">
                <button type="button" onClick={close} className="text-[13.5px] text-tx-meta hover:text-tx-primary min-h-[44px] px-3">Cancel</button>
                <button type="submit" form="pe-form" disabled={busy} className="bg-accent text-on-accent font-semibold text-[14px] px-5 py-2 rounded-btn min-h-[44px] disabled:opacity-50 disabled:pointer-events-none hover:brightness-110 transition duration-state">
                  {busy ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
