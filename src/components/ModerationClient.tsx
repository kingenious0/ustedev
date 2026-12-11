"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { timeAgo } from "@/lib/format";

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
    <article className="border-b border-border-subtle py-lg">
      <div className="flex items-center gap-sm flex-wrap font-label text-label-sm text-text-meta">
        <span className="text-danger">{report.reason}</span>
        <span className="text-text-faint">·</span>
        <span>{report.targetType.toUpperCase()}</span>
        <span className="text-text-faint">·</span>
        <span>{timeAgo(report.createdAt)}</span>
      </div>
      <div className="border border-border-hairline px-md py-md mt-sm">
        {report.targetTitle && <p className="text-text-primary text-[14px] font-medium leading-[20px]">{report.targetTitle}</p>}
        <p className="text-text-secondary text-[13px] leading-[20px] whitespace-pre-wrap mt-xs">{report.targetBody || "(removed or unavailable)"}</p>
      </div>
      <div className="font-label text-label-md text-text-meta mt-sm">
        <span className="text-text-faint">author (visible to you only) · </span>@{report.authorUsername}
        <span className="text-text-faint"> · reported by </span>@{report.reporterUsername}
      </div>
      {report.note && <p className="text-text-body text-[13px] mt-xs">Reporter note: {report.note}</p>}
      <div className="mt-md">
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="add a note (required for remove and ban)..."
          className="w-full bg-transparent border-0 border-b border-border-hairline focus:border-accent focus:ring-0 focus:outline-none py-xs px-0 text-[13px] leading-[20px] text-text-primary placeholder:text-text-faint"
        />
        <div className="flex items-center gap-lg mt-sm">
          <button type="button" disabled={!!busy} onClick={() => act("dismiss")} className="text-text-meta hover:text-text-body transition-colors duration-state-change ease-state-change font-label text-label-md disabled:text-text-faint">Dismiss</button>
          <button type="button" disabled={!!busy} onClick={() => act("remove")} className="text-text-secondary hover:text-accent transition-colors duration-state-change ease-state-change font-label text-label-md disabled:text-text-faint">Remove</button>
          <button type="button" disabled={!!busy} onClick={() => act("ban")} className="text-danger hover:text-danger-hover transition-colors duration-state-change ease-state-change font-label text-label-md disabled:text-text-faint">Ban user</button>
          {busy && <span className="font-label text-label-sm text-text-faint">working...</span>}
        </div>
        {error && <p className="font-label text-label-md text-danger mt-sm">{error}</p>}
        <p className="font-label text-label-sm text-text-faint mt-sm">notes are visible in the resolved log. users don&apos;t see them.</p>
      </div>
    </article>
  );
}

export function ModerationClient({ pending, resolved, banned }: { pending: ReportView[]; resolved: ReportView[]; banned: BanView[] }) {
  const [tab, setTab] = useState<"pending" | "resolved" | "banned">("pending");
  const tabs = [
    { key: "pending" as const, label: `Reports (${pending.length})` },
    { key: "resolved" as const, label: `Resolved (${resolved.length})` },
    { key: "banned" as const, label: `Banned (${banned.length})` },
  ];
  return (
    <div>
      <div className="flex items-center gap-lg border-b border-border-hairline">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`relative font-label text-label-md py-2 transition-colors duration-state-change ease-state-change ${tab === t.key ? "text-text-primary after:absolute after:left-0 after:right-0 after:-bottom-px after:h-[2px] after:bg-accent" : "text-text-meta hover:text-accent"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "pending" && (
        <div>
          {pending.length === 0 && <p className="py-xl font-label text-label-md text-text-meta text-center">Queue is clear. Nothing pending.</p>}
          {pending.map((r) => <ReportCard key={r.id} report={r} />)}
        </div>
      )}
      {tab === "resolved" && (
        <div className="divide-y divide-border-subtle">
          {resolved.length === 0 && <p className="py-xl font-label text-label-md text-text-meta text-center">Nothing resolved yet.</p>}
          {resolved.map((r) => (
            <div key={r.id} className="py-md">
              <div className="font-label text-label-sm text-text-meta">
                <span className="text-text-secondary">{r.action}</span> · {r.reason} · {timeAgo(r.createdAt)}
              </div>
              <p className="text-text-body text-[13px] leading-[20px] line-clamp-2 mt-xs">{r.targetTitle || r.targetBody}</p>
              {r.moderatorNote && <p className="font-label text-label-sm text-text-faint mt-xs">note: {r.moderatorNote}</p>}
            </div>
          ))}
        </div>
      )}
      {tab === "banned" && (
        <div className="divide-y divide-border-subtle">
          {banned.length === 0 && <p className="py-xl font-label text-label-md text-text-meta text-center">No banned users.</p>}
          {banned.map((b) => (
            <div key={b.id} className="py-md flex items-baseline justify-between gap-md flex-wrap">
              <span className="font-label text-label-md text-text-secondary">@{b.username}</span>
              <span className="font-label text-label-sm text-text-faint">{timeAgo(b.createdAt)} · by @{b.bannedBy}</span>
              <span className="text-text-body text-[13px] w-full">{b.reason}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
