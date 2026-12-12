"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { REPORT_REASONS } from "@/lib/validation";

export function ReportInline({ targetId, targetType }: { targetId: string; targetType: "post" | "secret" | "comment" }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  if (done) return <span className="font-mono text-[12px] text-tx-meta">Reported. An admin will look.</span>;

  async function submit() {
    if (!reason || busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ target_id: targetId, target_type: targetType, reason, note }),
      });
      if (res.status === 401) { router.push("/login"); return; }
      if (res.ok) setDone(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="inline-flex flex-col relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="text-[13px] text-tx-meta hover:text-[var(--badge-error-text)] transition-colors duration-state min-h-[44px] px-1 inline-flex items-center"
      >
        Report
      </button>
      {open && (
        <span className="flex flex-col mt-1 border border-line bg-surface rounded-card p-3.5 min-w-[260px] shadow-none z-20">
          <span className="flex flex-col divide-y divide-line">
            {REPORT_REASONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setReason(r)}
                aria-pressed={reason === r}
                className={`w-full text-left py-2.5 font-mono text-[12px] transition-colors duration-state ${reason === r ? "text-accent" : "text-tx-body hover:text-accent"}`}
              >
                {r}
              </button>
            ))}
          </span>
          <label htmlFor={`report-note-${targetId}`} className="sr-only">Report note (optional)</label>
          <input
            id={`report-note-${targetId}`}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a note (optional)..."
            className="w-full bg-transparent border-0 border-b border-line-input focus:border-accent focus:outline-none py-2.5 px-0 text-[14px] text-tx-primary placeholder:text-tx-meta"
          />
          <span className="flex items-center gap-4 pt-3">
            <button type="button" disabled={!reason || busy} onClick={submit} className="bg-accent text-on-accent font-semibold text-[13px] px-3.5 py-2 rounded-btn min-h-[40px] disabled:opacity-50 disabled:pointer-events-none">Submit report</button>
            <button type="button" onClick={() => setOpen(false)} className="text-[13px] text-tx-meta hover:text-tx-primary min-h-[44px]">Cancel</button>
          </span>
        </span>
      )}
    </span>
  );
}
