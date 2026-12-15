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
  authorUsername: string;
  reporterUsername: string;
  createdAt: string;
  status: string;
  action: string;
  moderatorNote: string;
}
export interface BanView {
  id: string;
  username: string;
  reason: string;
  bannedBy: string;
  createdAt: string;
}

function ReportCard({ report }: { report: ReportView }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function act(action: "dismiss" | "remove" | "ban") {
    if ((action === "remove" || action === "ban") && !note.trim()) {
      setError("A note is required for remove and ban.");
      return;
    }
    setBusy(action);
    setError("");
    try {
      const res = await fetch("/api/moderation", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ report_id: report.id, action, note: note.trim() }),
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
        <Badge variant="error">{report.reason}</Badge>
        <span className="font-mono text-[12px] text-tx-meta">{report.targetType} · {timeAgo(report.createdAt)}</span>
      </div>
      <div className="border border-line-input bg-inset rounded-btn px-3.5 py-3 mt-3">
        {report.targetTitle && <p className="text-tx-strong text-[15px] font-medium leading-[21px]">{report.targetTitle}</p>}
        <p className="text-tx-reading text-[14px] leading-[21px] whitespace-pre-wrap mt-1">{report.targetBody || "(removed or unavailable)"}</p>
      </div>
      <p className="font-mono text-[12px] text-tx-meta mt-3">
        author (visible to you only) · @{report.authorUsername} · reported by @{report.reporterUsername}
      </p>
      {report.note && <p className="text-[13.5px] text-tx-body mt-1.5">Reporter note: {report.note}</p>}
      <div className="mt-3.5">
        <label htmlFor={`mod-note-${report.id}`} className="sr-only">Moderator note</label>
        <input
          id={`mod-note-${report.id}`}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add a note (required for remove and ban)..."
          className="w-full min-h-[44px] box-border bg-transparent border-0 border-b border-line-input focus:border-accent focus:outline-none py-2 px-0 text-[14px] text-tx-primary placeholder:text-tx-meta transition-colors duration-state"
        />
        <div className="flex items-center gap-5 mt-2.5 flex-wrap">
          <button type="button" disabled={!!busy} onClick={() => act("dismiss")} className="text-tx-body hover:text-tx-primary transition-colors duration-state text-[13.5px] min-h-[44px] px-1 disabled:opacity-50">Dismiss</button>
          <button type="button" disabled={!!busy} onClick={() => act("remove")} className="text-tx-primary hover:text-accent transition-colors duration-state text-[13.5px] font-medium min-h-[44px] px-1 disabled:opacity-50">Remove</button>
          <button type="button" disabled={!!busy} onClick={() => act("ban")} className="transition-colors duration-state text-[13.5px] font-medium min-h-[44px] px-1 disabled:opacity-50" style={{ color: "var(--badge-error-text)" }}>Ban user</button>
          {busy && <span className="font-mono text-[12px] text-tx-meta">working...</span>}
        </div>
        {error && <p className="text-[13px] mt-2" style={{ color: "var(--badge-error-text)" }}>{error}</p>}
        <p className="font-mono text-[12px] text-tx-meta mt-1.5">Notes are visible in the resolved log. Users don&apos;t see them.</p>
      </div>
    </article>
  );
}

export function ModerationClient({ pending, resolved, banned, botsPaused = false }: { pending: ReportView[]; resolved: ReportView[]; banned: BanView[]; botsPaused?: boolean }) {
  const [tab, setTab] = useState<"pending" | "resolved" | "banned">("pending");
  const [paused, setPaused] = useState(botsPaused);
  const [botsBusy, setBotsBusy] = useState(false);
  const router = useRouter();

  async function toggleBots() {
    if (botsBusy) return;
    setBotsBusy(true);
    try {
      const res = await fetch("/api/moderation/bots", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ paused: !paused }),
      });
      if (!res.ok) return;
      setPaused(!paused);
      router.refresh();
    } catch { /* keep current state */ } finally { setBotsBusy(false); }
  }
  const tabs = [
    { key: "pending" as const, label: `Reports (${pending.length})` },
    { key: "resolved" as const, label: `Resolved (${resolved.length})` },
    { key: "banned" as const, label: `Banned (${banned.length})` },
  ];
  return (
    <div>
      <section aria-label="Bot accounts" className="bg-surface border border-line rounded-card p-4 mb-4 flex items-center justify-between gap-4 flex-wrap">
        <div className="min-w-0">
          <h2 className="font-semibold text-tx-strong text-[15px]">Bot accounts</h2>
          <p className="text-[13px] text-tx-meta mt-0.5">
            {paused ? "Paused — bots will not post, comment or vote." : "Active — 4 bots post, comment and vote within daily limits."}
          </p>
        </div>
        <button
          type="button"
          onClick={toggleBots}
          disabled={botsBusy}
          aria-pressed={paused}
          className="inline-flex items-center justify-center px-4 rounded-btn min-h-[44px] text-[14px] font-semibold bg-accent text-on-accent hover:brightness-110 transition duration-state disabled:opacity-60"
        >
          {botsBusy ? "Working…" : paused ? "Resume bots" : "Pause bots"}
        </button>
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
          {pending.map((r) => <ReportCard key={r.id} report={r} />)}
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
              <span className="font-mono text-[12px] text-tx-primary">@{b.username}</span>
              <span className="font-mono text-[12px] text-tx-meta">{timeAgo(b.createdAt)} · by @{b.bannedBy}</span>
              <span className="text-tx-body text-[13.5px] w-full">{b.reason}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
