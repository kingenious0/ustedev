"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { timeAgo } from "@/lib/format";
import { Badge, ChipButton } from "./ui";

export interface ReportView {
  id: string;
  reason: string;
  note: string;
  targetType: string;
  targetBody: string;
  targetTitle: string;
  createdAt: string;
  status: string;
  action: string;
  moderatorNote: string;
}
/** Pending queue entry grouped by target — content + reasons + count, never an author. */
export interface QueueTargetView {
  targetType: string;
  targetId: string;
  targetTitle: string;
  targetBody: string;
  reportCount: number;
  reasons: string[];
  createdAt: string;
}
export interface BanView {
  id: string;
  reason: string;
  createdAt: string;
}

function QueueCard({ item }: { item: QueueTargetView }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const key = `${item.targetType}:${item.targetId}`;

  async function act(action: "restore" | "remove" | "remove_strike" | "dismiss") {
    setBusy(action);
    setError("");
    try {
      const res = await fetch("/api/moderation/target", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ target_type: item.targetType, target_id: item.targetId, action, note: note.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not do that."); return; }
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <article className="bg-surface border border-line rounded-card p-4">
      <div className="flex items-center gap-2 flex-wrap">
        {item.reasons.map((r) => <Badge key={r} variant="error">{r}</Badge>)}
        <span className="font-mono text-[12px] text-tx-meta">{item.targetType} · {item.reportCount} {item.reportCount === 1 ? "report" : "reports"} · {timeAgo(item.createdAt)}</span>
      </div>
      <div className="border border-line-input bg-inset rounded-btn px-3.5 py-3 mt-3">
        {item.targetTitle && <p className="text-tx-strong text-[15px] font-medium leading-[21px]">{item.targetTitle}</p>}
        <p className="text-tx-reading text-[14px] leading-[21px] whitespace-pre-wrap mt-1">{item.targetBody || "(removed or unavailable)"}</p>
      </div>
      <div className="mt-3.5">
        <label htmlFor={`mod-note-${key}`} className="sr-only">Moderator note (optional)</label>
        <input
          id={`mod-note-${key}`}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional note for the log…"
          className="w-full min-h-[44px] box-border bg-transparent border-0 border-b border-line-input focus:border-accent focus:outline-none py-2 px-0 text-[14px] text-tx-primary placeholder:text-tx-meta transition-colors duration-state"
        />
        <div className="flex items-center gap-5 mt-2.5 flex-wrap">
          <button type="button" disabled={!!busy} onClick={() => act("restore")} className="text-tx-body hover:text-tx-primary transition-colors duration-state text-[13.5px] min-h-[44px] px-1 disabled:opacity-50">Restore</button>
          <button type="button" disabled={!!busy} onClick={() => act("dismiss")} className="text-tx-body hover:text-tx-primary transition-colors duration-state text-[13.5px] min-h-[44px] px-1 disabled:opacity-50">Dismiss reports</button>
          <button type="button" disabled={!!busy} onClick={() => act("remove")} className="text-tx-primary hover:text-accent transition-colors duration-state text-[13.5px] font-medium min-h-[44px] px-1 disabled:opacity-50">Remove</button>
          <button type="button" disabled={!!busy} onClick={() => act("remove_strike")} className="transition-colors duration-state text-[13.5px] font-medium min-h-[44px] px-1 disabled:opacity-50" style={{ color: "var(--badge-error-text)" }}>Remove + strike</button>
          {busy && <span className="font-mono text-[12px] text-tx-meta">working...</span>}
        </div>
        {error && <p className="text-[13px] mt-2" style={{ color: "var(--badge-error-text)" }}>{error}</p>}
        <p className="font-mono text-[12px] text-tx-meta mt-1.5">Strikes are applied server-side to the sealed author. Authors are never shown here.</p>
      </div>
    </article>
  );
}

export function ModerationClient({ pending, resolved, banned, postBotsPaused = false, likeBotsPaused = false, commentBotsPaused = false, welcome = null }: { pending: QueueTargetView[]; resolved: ReportView[]; banned: BanView[]; postBotsPaused?: boolean; likeBotsPaused?: boolean; commentBotsPaused?: boolean; welcome?: { title: string; body: string; isActive: boolean } | null }) {
  const [tab, setTab] = useState<"pending" | "resolved" | "banned">("pending");
  const [postsPaused, setPostsPaused] = useState(postBotsPaused);
  const [likesPaused, setLikesPaused] = useState(likeBotsPaused);
  const [systemBusy, setSystemBusy] = useState<"posts" | "likes" | null>(null);
  const [commentPaused, setCommentPaused] = useState(commentBotsPaused);
  const [commentBusy, setCommentBusy] = useState(false);
  const [welcomeTitle, setWelcomeTitle] = useState(welcome?.title ?? "");
  const [welcomeBody, setWelcomeBody] = useState(welcome?.body ?? "");
  const [welcomeActive, setWelcomeActive] = useState(welcome?.isActive ?? false);
  const [welcomeBusy, setWelcomeBusy] = useState(false);
  const [welcomeMsg, setWelcomeMsg] = useState("");
  const router = useRouter();

  async function saveWelcome() {
    if (welcomeBusy) return;
    setWelcomeBusy(true);
    setWelcomeMsg("");
    try {
      const res = await fetch("/api/moderation/welcome", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: welcomeTitle, body: welcomeBody, active: welcomeActive }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setWelcomeMsg(data.error || "Could not save."); return; }
      setWelcomeMsg("Saved — pinned at the top of the feed.");
      router.refresh();
    } catch {
      setWelcomeMsg("Could not save. Check your connection.");
    } finally {
      setWelcomeBusy(false);
    }
  }

  async function toggleSystem(system: "posts" | "likes") {
    if (systemBusy) return;
    setSystemBusy(system);
    const current = system === "posts" ? postsPaused : likesPaused;
    try {
      const res = await fetch("/api/moderation/bots", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ system, paused: !current }),
      });
      if (!res.ok) return;
      if (system === "posts") setPostsPaused(!current);
      else setLikesPaused(!current);
      router.refresh();
    } catch { /* keep current state */ } finally { setSystemBusy(null); }
  }
  async function toggleCommentBots() {
    if (commentBusy) return;
    setCommentBusy(true);
    try {
      const res = await fetch("/api/moderation/comment-bots", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ paused: !commentPaused }),
      });
      if (!res.ok) return;
      setCommentPaused(!commentPaused);
      router.refresh();
    } catch { /* keep current state */ } finally { setCommentBusy(false); }
  }

  const tabs = [
    { key: "pending" as const, label: `Reports (${pending.length})` },
    { key: "resolved" as const, label: `Resolved (${resolved.length})` },
    { key: "banned" as const, label: `Banned (${banned.length})` },
  ];
  return (
    <div>
      <section aria-label="Welcome message" className="bg-surface border border-line rounded-card p-4 mb-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="min-w-0">
            <h2 className="font-semibold text-tx-strong text-[15px]">Welcome message</h2>
            <p className="text-[13px] text-tx-meta mt-0.5">Pinned at the top of the feed for everyone. Editing it re-pins it for users who dismissed the last one.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={welcomeActive}
            aria-label="Show welcome message on the feed"
            onClick={() => setWelcomeActive((v) => !v)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-state ${welcomeActive ? "bg-accent border-accent" : "bg-canvas border-line-input"}`}
          >
            <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform duration-state ${welcomeActive ? "translate-x-[22px]" : "translate-x-[3px]"}`} />
          </button>
        </div>
        <label htmlFor="welcome-title" className="sr-only">Welcome title (optional)</label>
        <input
          id="welcome-title"
          value={welcomeTitle}
          onChange={(e) => setWelcomeTitle(e.target.value)}
          placeholder="Title (optional) — e.g. Welcome to UsteDev"
          maxLength={128}
          className="w-full mt-3.5 bg-canvas border border-line-input rounded-btn px-3 py-2 text-[14px] text-tx-primary placeholder:text-tx-meta focus:border-accent focus:outline-none min-h-[44px]"
        />
        <label htmlFor="welcome-body" className="sr-only">Welcome message</label>
        <textarea
          id="welcome-body"
          value={welcomeBody}
          onChange={(e) => setWelcomeBody(e.target.value)}
          placeholder="Type the welcome message every student sees at the top of the feed…"
          rows={4}
          maxLength={2000}
          className="w-full mt-2.5 bg-canvas border border-line-input rounded-btn px-3 py-2 text-[14px] text-tx-primary placeholder:text-tx-meta focus:border-accent focus:outline-none resize-none min-h-[100px]"
        />
        <div className="flex items-center gap-3 mt-2.5 flex-wrap">
          <button
            type="button"
            onClick={saveWelcome}
            disabled={welcomeBusy || !welcomeBody.trim()}
            className="inline-flex items-center justify-center px-4 rounded-btn min-h-[40px] text-[14px] font-semibold bg-accent text-on-accent hover:brightness-110 transition duration-state disabled:opacity-50 disabled:pointer-events-none"
          >
            {welcomeBusy ? "Saving…" : "Save welcome message"}
          </button>
          <span className="font-mono text-[11px] text-tx-meta">{welcomeActive ? "Active — visible on the feed" : "Inactive — hidden from the feed"}</span>
          {welcomeMsg && <span className="text-[12.5px] text-tx-meta" role="status">{welcomeMsg}</span>}
        </div>
      </section>

      <section aria-label="Bot accounts" className="bg-surface border border-line rounded-card p-4 mb-4">
        <h2 className="font-semibold text-tx-strong text-[15px]">Bot accounts</h2>
        <p className="text-[13px] text-tx-meta mt-0.5">Pause or resume each system separately — takes effect on the next tick.</p>
        <div className="divide-y divide-line mt-2">
          <div className="flex items-center justify-between gap-4 flex-wrap py-3">
            <div className="min-w-0">
              <h3 className="font-medium text-tx-strong text-[14px]">Post bots</h3>
              <p className="text-[13px] text-tx-meta mt-0.5">
                {postsPaused
                  ? "Paused — no Team scheduled posts or ambient bot posts will happen."
                  : "Active — the UsteDev Team posts prompts/polls and scheduled bot posts."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleSystem("posts")}
              disabled={systemBusy !== null}
              aria-pressed={postsPaused}
              className="inline-flex items-center justify-center px-4 rounded-btn min-h-[44px] text-[14px] font-semibold bg-accent text-on-accent hover:brightness-110 transition duration-state disabled:opacity-60"
            >
              {systemBusy === "posts" ? "Working…" : postsPaused ? "Resume post bots" : "Pause post bots"}
            </button>
          </div>
          <div className="flex items-center justify-between gap-4 flex-wrap py-3">
            <div className="min-w-0">
              <h3 className="font-medium text-tx-strong text-[14px]">Like bots</h3>
              <p className="text-[13px] text-tx-meta mt-0.5">
                {likesPaused
                  ? "Paused — no ambient upvotes will happen."
                  : "Active — like-only bots add capped ambient upvotes within daily limits."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleSystem("likes")}
              disabled={systemBusy !== null}
              aria-pressed={likesPaused}
              className="inline-flex items-center justify-center px-4 rounded-btn min-h-[44px] text-[14px] font-semibold bg-accent text-on-accent hover:brightness-110 transition duration-state disabled:opacity-60"
            >
              {systemBusy === "likes" ? "Working…" : likesPaused ? "Resume like bots" : "Pause like bots"}
            </button>
          </div>
          <div className="flex items-center justify-between gap-4 flex-wrap py-3">
            <div className="min-w-0">
              <h3 className="font-medium text-tx-strong text-[14px]">Comment bots</h3>
              <p className="text-[13px] text-tx-meta mt-0.5">
                {commentPaused ? "Paused — no bot comments or replies will be generated." : "Active — bots comment on posts up to 2 days old and reply back in conversations, paced (max 1 new comment per bot per 6h)."}
              </p>
            </div>
            <button
              type="button"
              onClick={toggleCommentBots}
              disabled={commentBusy}
              aria-pressed={commentPaused}
              className="inline-flex items-center justify-center px-4 rounded-btn min-h-[44px] text-[14px] font-semibold bg-accent text-on-accent hover:brightness-110 transition duration-state disabled:opacity-60"
            >
              {commentBusy ? "Working…" : commentPaused ? "Resume comment bots" : "Pause comment bots"}
            </button>
          </div>
        </div>
      </section>

      <div className="flex items-center gap-2 flex-wrap" role="tablist" aria-label="Moderation queues">
        {tabs.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}>
            <ChipButton active={tab === t.key}>{t.label}</ChipButton>
          </button>
        ))}
      </div>

      {tab === "pending" && (
        <div className="flex flex-col gap-3.5 mt-4">
          {pending.length === 0 && <p className="py-10 font-mono text-[12px] text-tx-meta text-center">Queue is clear. Nothing pending.</p>}
          {pending.map((r) => <QueueCard key={`${r.targetType}:${r.targetId}`} item={r} />)}
        </div>
      )}
      {tab === "resolved" && (
        <div className="bg-surface border border-line rounded-card mt-4 divide-y divide-line overflow-hidden">
          {resolved.length === 0 && <p className="py-10 font-mono text-[12px] text-tx-meta text-center">Nothing resolved yet.</p>}
          {resolved.map((r) => (
            <div key={r.id} className="px-4 py-3.5">
              <div className="flex items-center gap-2 flex-wrap font-mono text-[12px] text-tx-meta">
                <span className="text-tx-primary">{r.action}</span><span>·</span><span>{r.reason}</span><span>·</span><span>{timeAgo(r.createdAt)}</span>
              </div>
              <p className="text-tx-body text-[13.5px] leading-[20px] line-clamp-2 mt-1">{r.targetTitle || r.targetBody}</p>
              {r.moderatorNote && <p className="font-mono text-[12px] text-tx-meta mt-1">note: {r.moderatorNote}</p>}
            </div>
          ))}
        </div>
      )}
      {tab === "banned" && (
        <div className="bg-surface border border-line rounded-card mt-4 divide-y divide-line overflow-hidden">
          {banned.length === 0 && <p className="py-10 font-mono text-[12px] text-tx-meta text-center">No banned users.</p>}
          {banned.map((b) => (
            <div key={b.id} className="px-4 py-3.5 flex items-baseline justify-between gap-3 flex-wrap">
              <span className="font-mono text-[12px] text-tx-primary">Account banned</span>
              <span className="font-mono text-[12px] text-tx-meta">{timeAgo(b.createdAt)}</span>
              <span className="text-tx-body text-[13.5px] w-full">{b.reason}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
