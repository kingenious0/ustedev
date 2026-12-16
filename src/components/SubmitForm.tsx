"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { parseTags } from "@/lib/format";
import { AttachmentPicker, uploadAttachments, UploadProgress } from "./AttachmentPicker";
import { Field, inputCls, textareaCls } from "./ui";
import { Icon } from "./icons";
import { LogoMarkSmall } from "./Logo";
import { MentionTextarea } from "./MentionTextarea";

type Tab = "text" | "link" | "project" | "secret";

const TABS: { key: Tab; label: string }[] = [
  { key: "text", label: "Text" },
  { key: "link", label: "Link" },
  { key: "project", label: "Project" },
];

export interface SubmitInitial {
  title: string;
  body: string;
  community_slug: string;
  tech_stack: string[];
  repo_url: string;
  live_url: string;
  link_url: string;
  looking_for: string;
  collab_intent: string;
  compensation?: string;
  is_open_to_collab: boolean;
  status: string | null;
}

export function SubmitForm({
  communities,
  initialTab,
  initialTitle = "",
  editingId,
  initial,
}: {
  communities: { slug: string; name: string }[];
  initialTab: Tab;
  initialTitle?: string;
  editingId?: string;
  initial?: SubmitInitial;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [community, setCommunity] = useState(initial?.community_slug ?? communities[0]?.slug ?? "");
  const [title, setTitle] = useState(initial?.title ?? initialTitle);
  const [body, setBody] = useState(initial?.body ?? "");
  const [linkUrl, setLinkUrl] = useState(initial?.link_url ?? "");
  const [tags, setTags] = useState((initial?.tech_stack ?? []).join(", "));
  const [repoUrl, setRepoUrl] = useState(initial?.repo_url ?? "");
  const [liveUrl, setLiveUrl] = useState(initial?.live_url ?? "");
  const [lookingFor, setLookingFor] = useState(initial?.looking_for ?? "");
  const [status, setStatus] = useState(initial?.status ?? "shipped");
  const [intent, setIntent] = useState(initial?.collab_intent ?? "none");
  const [compensation, setCompensation] = useState(initial?.compensation ?? "learning");
  const [openCollab, setOpenCollab] = useState(initial?.is_open_to_collab ?? false);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploadPct, setUploadPct] = useState<number | null>(null);

  const valid = useMemo(() => {
    if (tab === "secret") return body.trim().length > 0;
    if (!title.trim()) return false;
    if (tab === "text" && !body.trim()) return false;
    if (tab === "link" && (!/^https?:\/\//i.test(linkUrl.trim()) || !body.trim())) return false;
    if (tab === "project" && !repoUrl.trim()) return false;
    return true;
  }, [tab, title, body, linkUrl, repoUrl]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    setError("");
    try {
      if (tab === "secret") {
        const attachment_ids = await uploadAttachments(files, true, files.length ? setUploadPct : undefined);
        const res = await fetch("/api/secrets", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ body: body.trim(), attachment_ids }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.status === 401) { router.push("/login"); return; }
        if (!res.ok) { setError(data.error || "Could not post that."); return; }
        router.push(data.id ? `/secrets/${data.id}` : "/secrets");
        router.refresh();
        return;
      }
      const payload = {
        type: tab === "project" ? "project" : "discussion",
        title: title.trim(),
        body: body.trim(),
        community_slug: community,
        tech_stack: parseTags(tags),
        repo_url: tab === "project" ? repoUrl.trim() : "",
        live_url: tab === "project" ? liveUrl.trim() : "",
        link_url: tab === "link" ? linkUrl.trim() : "",
        looking_for: lookingFor.trim(),
        collab_intent: intent,
        compensation: tab === "project" ? compensation : "learning",
        is_open_to_collab: openCollab,
        status: tab === "project" ? status : null,
      };
      const res = editingId
        ? await fetch(`/api/posts/${editingId}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) })
        : await fetch("/api/posts", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ ...payload, attachment_ids: await uploadAttachments(files, false, files.length ? setUploadPct : undefined) }),
          });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) { router.push("/login"); return; }
      if (!res.ok) { setError(data.error || "Could not post that."); return; }
      router.push(data.id ? `/post/${data.id}` : "/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not post that.");
    } finally {
      setBusy(false);
      setUploadPct(null);
    }
  }

  const chipCls = (active: boolean) =>
    `inline-flex items-center justify-center px-3 py-[5px] rounded-btn border text-[13.5px] leading-[20px] min-h-[36px] transition-colors duration-state ${
      active ? "text-tx-strong" : "text-tx-body hover:text-tx-primary"
    }`;
  const chipStyle = (active: boolean) =>
    active ? { background: "var(--segment-active)", borderColor: "var(--border-emphasis)" } : { borderColor: "var(--border-input)", background: "var(--canvas)" };

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="flex items-center gap-2 flex-wrap" role="tablist" aria-label="Post type">
        {TABS.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)} className={chipCls(tab === t.key)} style={chipStyle(tab === t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "secret" && (
        <div className="border border-line-emphasis rounded-card px-4 py-3.5 bg-inset">
          <p className="text-tx-primary text-[14px] leading-[21px]">
            Posting anonymously. Admins can still see this. Location data is removed from images. You can&apos;t edit it after posting.
          </p>
        </div>
      )}

      {tab !== "secret" && (
        <>
          <Field label="Community" htmlFor="f-community">
            <select id="f-community" value={community} onChange={(e) => setCommunity(e.target.value)} className={inputCls} aria-label="Community">
              <option value="">No community</option>
              {communities.map((c) => (
                <option key={c.slug} value={c.slug}>c/{c.slug}</option>
              ))}
            </select>
          </Field>

          <Field label="Title" htmlFor="f-title">
            <input id="f-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What are you working on?" maxLength={256} className={`${inputCls} !text-[17px] font-medium`} />
          </Field>

          {tab === "link" && (
            <Field label="Link URL" htmlFor="f-link" helper="Where this post points. The body says why it matters.">
              <input id="f-link" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://..." inputMode="url" className={inputCls} />
            </Field>
          )}

          <Field label="Body" htmlFor="f-body" helper="Plain text. Code blocks work best pasted as-is.">
            <MentionTextarea id="f-body" ariaLabel="Body" value={body} onChange={setBody} rows={7} placeholder="Write something. Say what it does, what's working, and exactly what you need." className={`${textareaCls} min-h-[200px]`} />
          </Field>
        </>
      )}

      {tab === "secret" && (
        <Field label="Secret" htmlFor="f-secret" helper="Anonymous to everyone but admins. Be honest, not cruel.">
          <MentionTextarea id="f-secret" ariaLabel="Secret" value={body} onChange={setBody} rows={6} placeholder="Say it. Nobody will know it was you." maxLength={4000} className={`${textareaCls} min-h-[200px]`} />
        </Field>
      )}

      {!editingId && (
        <div>
          <span className="block text-[13px] font-medium text-tx-primary mb-1.5" id="attachments-label">
            Attachments
          </span>
          <div aria-labelledby="attachments-label">
            <AttachmentPicker secret={tab === "secret"} onChange={setFiles} />
          </div>
        </div>
      )}
      {editingId && (
        <p className="text-[13px] text-tx-meta">Existing attachments stay as they are. To change them, delete this post and publish a new one.</p>
      )}

      {tab !== "secret" && tab !== "project" && (
        <Field label="Tags" htmlFor="f-tags" helper="Separate with commas.">
          <input id="f-tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="nextjs, supabase" className={inputCls} />
        </Field>
      )}

      {tab === "project" && (
        <>
          <Field label="Tech stack" htmlFor="f-tech" helper="Separate with commas.">
            <input id="f-tech" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="next.js, tailwind, appwrite" className={inputCls} />
          </Field>
          <Field label="Repo URL" htmlFor="f-repo">
            <input id="f-repo" value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)} placeholder="https://github.com/you/project" inputMode="url" className={inputCls} />
          </Field>
          <Field label="Live URL (optional)" htmlFor="f-live">
            <input id="f-live" value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} placeholder="https://..." inputMode="url" className={inputCls} />
          </Field>
          <Field label="Looking for" htmlFor="f-looking" helper="Shown on the collab board.">
            <input id="f-looking" value={lookingFor} onChange={(e) => setLookingFor(e.target.value)} placeholder="React Native, iOS" className={inputCls} />
          </Field>
          <div className="flex items-end gap-5 flex-wrap">
            <Field label="Status" htmlFor="f-status">
              <select id="f-status" value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputCls} w-[180px]`}>
                <option value="shipped">Shipped</option>
                <option value="in_progress">In progress</option>
                <option value="abandoned">Abandoned</option>
              </select>
            </Field>
            <Field label="Collab intent" htmlFor="f-intent">
              <select id="f-intent" value={intent} onChange={(e) => setIntent(e.target.value)} className={`${inputCls} w-[220px]`}>
                <option value="none">None</option>
                <option value="seeking_teammates">Looking for teammates</option>
                <option value="seeking_team">Looking to join</option>
              </select>
            </Field>
            <Field label="Collab type" htmlFor="f-comp" helper="Paid gigs show a badge on the collab board.">
              <select id="f-comp" value={compensation} onChange={(e) => setCompensation(e.target.value)} className={`${inputCls} w-[200px]`}>
                <option value="learning">Free / learning collab</option>
                <option value="paid">Paid / client work</option>
              </select>
            </Field>
          </div>
        </>
      )}

      {tab === "text" && (
        <div className="max-w-[320px]">
          <Field label="Collab intent" htmlFor="f-intent2">
            <select id="f-intent2" value={intent} onChange={(e) => setIntent(e.target.value)} className={inputCls}>
              <option value="none">None</option>
              <option value="seeking_teammates">Looking for teammates</option>
              <option value="seeking_team">Looking to join</option>
            </select>
          </Field>
          {intent !== "none" && (
            <input value={lookingFor} onChange={(e) => setLookingFor(e.target.value)} placeholder="Looking for (optional) — e.g. a designer" className={`${inputCls} mt-3`} aria-label="Looking for" />
          )}
        </div>
      )}

      {tab !== "secret" && (
        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => setOpenCollab((o) => !o)}
            aria-pressed={openCollab}
            className={`inline-flex items-center gap-1.5 px-3 py-[5px] rounded-btn border text-[13.5px] leading-[20px] min-h-[36px] transition-colors duration-state ${openCollab ? "text-accent" : "text-tx-body hover:text-tx-primary"}`}
            style={openCollab ? { background: "var(--badge-collab-bg)", borderColor: "var(--badge-collab-border)" } : { borderColor: "var(--border-input)", background: "var(--canvas)" }}
          >
            {openCollab && <Icon name="check" size={14} />} Open to collab
          </button>
          <span className="text-[13.5px] text-tx-meta">Shows a badge so builders can find you.</span>
        </div>
      )}

      {busy && uploadPct !== null && <UploadProgress pct={uploadPct} />}

      {error && (
        <p className="flex items-center gap-2 text-[13px]" style={{ color: "var(--badge-error-text)" }} role="alert">
          <LogoMarkSmall size={18} /> {error}
        </p>
      )}

      {/* Floating submit bar: sticks above the tab bar while scrolling the long form, so Post is always one tap away. */}
      <div className="sticky z-30 flex justify-end pointer-events-none bottom-[calc(var(--tab-bar-height,68px)+24px+env(safe-area-inset-bottom,0px))] md:bottom-4">
        <button
          type="submit"
          disabled={!valid || busy}
          aria-label={editingId ? "Save changes" : "Post"}
          className="pointer-events-auto inline-flex items-center gap-2 bg-accent text-on-accent font-semibold text-[15px] px-6 rounded-full min-h-[52px] border border-line disabled:opacity-50 disabled:pointer-events-none hover:brightness-110 transition duration-state"
        >
          {busy ? (uploadPct !== null ? `Uploading… ${uploadPct}%` : "Posting…") : editingId ? "Save changes" : tab === "secret" ? "Post secret" : "Post"}
        </button>
      </div>
    </form>
  );
}
