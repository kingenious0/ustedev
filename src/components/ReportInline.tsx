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

  if (done) return <span className="font-label text-label-md text-text-meta">Reported. An admin will look.</span>;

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
    <span className="inline-flex flex-col">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="font-label text-label-md text-text-faint hover:text-danger transition-colors duration-state-change ease-state-change"
      >
        Report
      </button>
      {open && (
        <span className="flex flex-col mt-sm border border-border-hairline bg-canvas p-md gap-0 min-w-[240px]">
          <span className="flex flex-col divide-y divide-border-subtle">
            {REPORT_REASONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setReason(r)}
                className={`w-full text-left py-2 font-label text-label-md transition-colors duration-state-change ease-state-change ${reason === r ? "text-accent" : "text-text-body hover:text-accent"}`}
              >
                {r}
              </button>
            ))}
          </span>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="add a note (optional)..."
            className="w-full bg-transparent border-0 border-b border-border-hairline focus:border-accent focus:ring-0 focus:outline-none py-2 px-0 text-[13px] leading-[20px] text-text-primary placeholder:text-text-faint"
          />
          <span className="flex items-center gap-md pt-sm">
            <button type="button" disabled={!reason || busy} onClick={submit} className="font-label text-label-md text-accent disabled:text-text-faint disabled:cursor-not-allowed">Submit report</button>
            <button type="button" onClick={() => setOpen(false)} className="font-label text-label-md text-text-meta hover:text-text-body">Cancel</button>
          </span>
        </span>
      )}
    </span>
  );
}
