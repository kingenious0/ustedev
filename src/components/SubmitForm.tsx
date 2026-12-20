"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { parseTags } from "@/lib/format";
import { AttachmentPicker, uploadAttachments, UploadProgress } from "./AttachmentPicker";
import { Field, inputCls, textareaCls } from "./ui";
import { Icon } from "./icons";
import { LogoMarkSmall } from "./Logo";
import { MentionTextarea } from "./MentionTextarea";
import { PostAsMeSwitch, useAnonymousCaptureGuard } from "./IdentitySwitch";

type Tab = "post" | "poll" | "question" | "project";

/** Campus-first order: general posts first, developer mode (Project) last. */
const TABS: { key: Tab; label: string }[] = [
  { key: "post", label: "Gist" },
  { key: "question", label: "Question" },
  { key: "poll", label: "Poll" },
  { key: "project", label: "Project" },
];

export interface SupportNotice { message: string; counselling_contact: string; emergency_contact: string }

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

/** Body text that hints at a security topic (keeps "hackathon" out of the match). */
const RISKY_BODY = /\b(hack(?!athon)|backdoor|exploit|password)/i;

export function SubmitForm({
  communities,
  initialTab,
  initialTitle = "",
  editingId,
  initial,
  username = "",
}: {
  communities: { slug: string; name: string }[];
  initialTab: Tab;
  initialTitle?: string;
  editingId?: string;
  initial?: SubmitInitial;
  username?: string;
}) {
  useAnonymousCaptureGuard(true);
  const router = useRouter();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [community, setCommunity] = useState(initial?.community_slug ?? "");
  const [postAsMe, setPostAsMe] = useState(false);
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""]);
  const [support, setSupport] = useState<SupportNotice | null>(null);
  const [postedId, setPostedId] = useState<string | null>(null);
  const [title, setTitle] = useState(initial?.title ?? initialTitle);
  const [body, setBody] = useState(initial?.body ?? "");
  const [linkUrl, setLinkUrl] = useState(initial?.link_url ?? "");
  const [showLink, setShowLink] = useState(!!(initial?.link_url));
  const [tags, setTags] = useState((initial?.tech_stack ?? []).join(", "));
  const [repoUrl, setRepoUrl] = useState(initial?.repo_url ?? "");
  const [liveUrl, setLiveUrl] = useState(initial?.live_url ?? "");
  const [lookingFor, setLookingFor] = useState(initial?.looking_for ?? "");
  const [status, setStatus] = useState(initial?.status ?? "shipped");
  const [intent, setIntent] = useState(initial?.collab_intent ?? "none");
  const [compensation, setCompensation] = useState(initial?.compensation ?? "learning");
  const [openCollab, setOpenCollab] = useState(initial?.is_open_to_collab ?? false);
  const [files, setFiles] = useState<File[]>([]);
  // Attachment ids pre-uploaded by the picker while the user types.
  const attachmentIdsRef = useRef<(string | null)[]>([]);
  function handleAttachmentIds(ids: (string | null)[]) {
    attachmentIdsRef.current = ids;
  }
  /** Brief wait for background uploads, then a single retry upload for any that failed. */
  async function resolveAttachmentIds(anonymous: boolean): Promise<string[]> {
    if (files.length === 0) return [];
    let ids = attachmentIdsRef.current;
    const deadline = Date.now() + 30000;
    while ((ids.length < files.length || ids.some((x) => x === null)) && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 120));
      ids = attachmentIdsRef.current;
    }
    const missing = files.map((_, i) => i).filter((i) => !ids[i]);
    if (missing.length > 0) {
      const uploaded = await uploadAttachments(missing.map((i) => files[i]), anonymous, setUploadPct);
      ids = [...ids];
      missing.forEach((idx, k) => { ids[idx] = uploaded[k] ?? null; });
      attachmentIdsRef.current = ids;
    }
    return ids.filter((x): x is string => !!x);
  }
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploadPct, setUploadPct] = useState<number | null>(null);

  const isProject = tab === "project";
  const riskyBody = useMemo(() => RISKY_BODY.test(body), [body]);

  const valid = useMemo(() => {
    if (tab === "poll") {
      const opts = pollOptions.map((o) => o.trim()).filter(Boolean);
      return title.trim().length > 0 && opts.length >= 2 && new Set(opts.map((o) => o.toLowerCase())).size === opts.length;
    }
    if (tab === "question") return title.trim().length > 0 || body.trim().length > 0;
    if (tab === "post") return body.trim().length > 0 && (!linkUrl.trim() || /^https?:\/\//i.test(linkUrl.trim()));
    if (tab === "project") return title.trim().length > 0 && repoUrl.trim().length > 0;
    return true;
  }, [tab, title, body, linkUrl, repoUrl, pollOptions]);

  const submitLockRef = useRef(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    // Synchronous lock: two taps in one frame both see busy=false from state.
    if (!valid || busy || submitLockRef.current) return;
    submitLockRef.current = true;
    setBusy(true);
    setError("");
    try {
      const anonymous = tab !== "project" && !postAsMe;
      const payload = {
        type: tab,
        is_anonymous: anonymous,
        poll_options: tab === "poll" ? pollOptions.map((o) => o.trim()).filter(Boolean) : [],
        title: title.trim(),
        body: body.trim(),
        community_slug: community,
        // Hidden fields still round-trip on edit: state keeps the saved values.
        tech_stack: parseTags(tags),
        repo_url: tab === "project" ? repoUrl.trim() : "",
        live_url: tab === "project" ? liveUrl.trim() : "",
        link_url: editingId ? linkUrl.trim() : tab === "post" ? linkUrl.trim() : "",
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
            body: JSON.stringify({ ...payload, attachment_ids: await resolveAttachmentIds(anonymous) }),
          });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) { router.push("/login"); return; }
      if (!res.ok) { setError(data.error || "Could not post that."); return; }
      if (data.support && !editingId) {
        // Supportive notice stays on screen with the post link instead of redirecting away.
        setSupport(data.support as SupportNotice);
        setPostedId(data.id as string);
        router.refresh();
        return;
      }
      router.push(data.id ? `/post/${data.id}` : "/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not post that.");
    } finally {
      setBusy(false);
      setUploadPct(null);
      submitLockRef.current = false;
    }
  }

  const chipCls = (active: boolean) =>
    `inline-flex items-center justify-center px-3 py-[5px] rounded-btn border text-[13.5px] leading-[20px] min-h-[36px] transition-colors duration-state ${
      active ? "text-tx-strong" : "text-tx-body hover:text-tx-primary"
    }`;
  const chipStyle = (active: boolean) =>
    active ? { background: "var(--segment-active)", borderColor: "var(--border-emphasis)" } : { borderColor: "var(--border-input)", background: "var(--canvas)" };

  const bodyPlaceholder =
    tab === "question" ? "What do you want to ask?"
    : tab === "post" ? "Say it. Nobody will know it was you."
    : tab === "project" ? "What did you build, what works, and what do you need?"
    : "Add context for your poll (optional).";

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="flex items-center gap-2 flex-wrap" role="tablist" aria-label="Post type">
        {TABS.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)} className={chipCls(tab === t.key)} style={chipStyle(tab === t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      <>
        <Field label="Community (optional)" htmlFor="f-community" helper="Posts without a community go to the Campus feed.">
          <select id="f-community" value={community} onChange={(e) => setCommunity(e.target.value)} className={inputCls} aria-label="Community">
            <option value="">Campus feed (no community)</option>
            {communities.map((c) => (
              <option key={c.slug} value={c.slug}>c/{c.slug}</option>
            ))}
          </select>
        </Field>

        <Field label={tab === "poll" ? "Question" : tab === "project" ? "Title" : "Title (optional)"} htmlFor="f-title">
          <input
            id="f-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={tab === "poll" ? "Ask the campus…" : "Give it a short title (optional)"}
            maxLength={256}
            className={`${inputCls} !text-[17px] font-medium`}
          />
        </Field>

        {tab === "poll" && (
          <div className="flex flex-col gap-2">
            <span className="block text-[13px] font-medium text-tx-primary">Options</span>
            {pollOptions.map((opt, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  aria-label={`Poll option ${i + 1}`}
                  value={opt}
                  onChange={(e) => setPollOptions(pollOptions.map((o, j) => (j === i ? e.target.value : o)))}
                  placeholder={`Option ${i + 1}`}
                  maxLength={80}
                  className={inputCls}
                />
                {pollOptions.length > 2 && (
                  <button type="button" aria-label={`Remove option ${i + 1}`} onClick={() => setPollOptions(pollOptions.filter((_, j) => j !== i))} className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] text-tx-meta hover:text-tx-primary transition-colors duration-state">
                    <Icon name="x" size={15} />
                  </button>
                )}
              </div>
            ))}
            {pollOptions.length < 4 && (
              <button type="button" onClick={() => setPollOptions([...pollOptions, ""])} className="self-start text-[13.5px] text-accent hover:brightness-110 inline-flex items-center gap-1 min-h-[36px] transition duration-state">
                <Icon name="plus" size={14} /> Add option
              </button>
            )}
          </div>
        )}

        {tab === "post" && (
          <div>
            {!showLink ? (
              <button
                type="button"
                onClick={() => setShowLink(true)}
                className="inline-flex items-center gap-1.5 text-[13.5px] text-tx-meta hover:text-tx-primary min-h-[36px] transition-colors duration-state"
              >
                <Icon name="link" size={14} /> Add a link (optional)
              </button>
            ) : (
              <Field label="Link (optional)" htmlFor="f-link">
                <div className="flex items-center gap-2">
                  <input id="f-link" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://..." inputMode="url" className={inputCls} />
                  {!linkUrl && (
                    <button type="button" aria-label="Remove link" onClick={() => setShowLink(false)} className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-tx-meta hover:text-tx-primary transition-colors duration-state shrink-0">
                      <Icon name="x" size={15} />
                    </button>
                  )}
                </div>
              </Field>
            )}
          </div>
        )}

        <Field label="Body" htmlFor="f-body" helper={tab === "project" ? "Plain text. Code blocks work best pasted as-is." : undefined}>
          <MentionTextarea id="f-body" ariaLabel="Body" value={body} onChange={setBody} rows={7} maxLength={4000} placeholder={bodyPlaceholder} className={`${textareaCls} min-h-[200px]`} />
        </Field>

        {isProject ? (
          <PostAsMeSwitch username={username} checked={true} onChange={() => {}} locked />
        ) : editingId ? (
          <p className="text-[13px] text-tx-meta">Your name showing on this post won&apos;t change.</p>
        ) : (
          <PostAsMeSwitch username={username} checked={postAsMe} onChange={setPostAsMe} />
        )}

        <p className="text-[12px] leading-[17px] text-tx-meta">
          Keep it about things, not people. No naming individuals, no private information, no threats. <a href="/rules" target="_blank" rel="noreferrer" className="text-accent hover:brightness-110 transition duration-state">Community rules</a>
        </p>
      </>

      {support && (
        <div className="border border-line-emphasis rounded-card px-4 py-3.5 bg-inset flex flex-col gap-2" role="status">
          <p className="text-tx-primary text-[14px] leading-[21px]">{support.message}</p>
          <p className="text-[13px] leading-[19px] text-tx-body">{support.counselling_contact}</p>
          <p className="text-[13px] leading-[19px] text-tx-body">{support.emergency_contact}</p>
          {postedId && (
            <a href={`/post/${postedId}`} className="self-start text-[13.5px] font-semibold text-accent hover:brightness-110 inline-flex items-center min-h-[36px] transition duration-state">
              View your post
            </a>
          )}
        </div>
      )}

      {!editingId && (
        <div>
          <span className="block text-[13px] font-medium text-tx-primary mb-1.5" id="attachments-label">
            Attachments
          </span>
          <div aria-labelledby="attachments-label">
            <AttachmentPicker secret={tab !== "project" && !postAsMe} onChange={setFiles} onAttachmentIds={handleAttachmentIds} />
          </div>
        </div>
      )}
      {editingId && (
        <p className="text-[13px] text-tx-meta">Existing attachments stay as they are. To change them, delete this post and publish a new one.</p>
      )}

      {/* Developer fields stay behind Project; hidden values still round-trip on edit. */}
      {isProject && (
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
          <div className="flex items-end gap-5 flex-wrap">
            <Field label="Status" htmlFor="f-status">
              <select id="f-status" value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputCls} w-[180px]`}>
                <option value="shipped">Shipped</option>
                <option value="in_progress">In progress</option>
                <option value="abandoned">Abandoned</option>
              </select>
            </Field>
            <Field label="Looking for" htmlFor="f-looking" helper="Shown on the collab board.">
              <input id="f-looking" value={lookingFor} onChange={(e) => setLookingFor(e.target.value)} placeholder="React Native, iOS" className={`${inputCls} w-[220px]`} />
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
            <span className="text-[13.5px] text-tx-meta">Shows a badge on your project.</span>
          </div>
        </>
      )}

      {busy && uploadPct !== null && <UploadProgress pct={uploadPct} />}

      {error && (
        <p className="flex items-center gap-2 text-[13px]" style={{ color: "var(--badge-error-text)" }} role="alert">
          <LogoMarkSmall size={18} /> {error}
        </p>
      )}

      {/* Floating submit bar: sticks above the tab bar while scrolling the long form, so Post is always one tap away. */}
      <div className="sticky z-30 flex flex-col gap-2 pointer-events-none bottom-[calc(var(--tab-bar-height,68px)+24px+env(safe-area-inset-bottom,0px))] md:bottom-4">
        {riskyBody && (
          <p
            className="pointer-events-auto flex items-start gap-2 text-[13px] leading-[18px] px-3 py-2 rounded-btn border"
            style={{ background: "#2a2110", borderColor: "#4a3a14", color: "var(--badge-collab-text)" }}
            role="status"
          >
            <Icon name="shield" size={15} className="shrink-0 mt-[1px]" />
            <span>Avoid posting security exploits or naming specific systems/people. Take it to admin first if it&apos;s a vulnerability.</span>
          </p>
        )}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!valid || busy}
            aria-label={editingId ? "Save changes" : "Post"}
            className="pointer-events-auto inline-flex items-center gap-2 bg-accent text-on-accent font-semibold text-[15px] px-6 rounded-full min-h-[52px] border border-line disabled:opacity-50 disabled:pointer-events-none hover:brightness-110 transition duration-state"
          >
            {busy ? (uploadPct !== null ? `Uploading… ${uploadPct}%` : "Posting…") : editingId ? "Save changes" : "Post"}
          </button>
        </div>
      </div>
    </form>
  );
}
