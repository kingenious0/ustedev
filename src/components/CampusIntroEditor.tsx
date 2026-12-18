"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Founder editor for the pinned Campus-feed intro card. Users cannot dismiss
 * the card; turning it off here hides it for everyone.
 */
export function CampusIntroEditor({ initialBody, initialActive }: { initialBody: string; initialActive: boolean }) {
  const router = useRouter();
  const [body, setBody] = useState(initialBody);
  const [active, setActive] = useState(initialActive);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function save(nextActive: boolean = active) {
    if (busy || !body.trim()) return;
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/moderation/campus-intro", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ body: body.trim(), active: nextActive }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setMsg(data.error || "Could not save."); return; }
      setActive(nextActive);
      setMsg(nextActive ? "Saved — pinned at the top of the Campus feed." : "Saved — hidden from the Campus feed.");
      router.refresh();
    } catch {
      setMsg("Could not save. Check your connection.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="Campus feed intro" className="bg-surface border border-line rounded-card p-4 mb-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="min-w-0">
          <h2 className="font-semibold text-tx-strong text-[15px]">Campus feed intro</h2>
          <p className="text-[13px] text-tx-meta mt-0.5">
            Pinned at the top of the feed. Users can&apos;t dismiss it — {active ? "currently ON" : "currently OFF (hidden for everyone)"}.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={active}
          aria-label="Show campus intro on the feed"
          onClick={() => void save(!active)}
          disabled={busy || !body.trim()}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-state disabled:opacity-50 ${active ? "bg-accent border-accent" : "bg-canvas border-line-input"}`}
        >
          <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform duration-state ${active ? "translate-x-[22px]" : "translate-x-[3px]"}`} />
        </button>
      </div>
      <label htmlFor="campus-intro-body" className="sr-only">Campus intro text</label>
      <textarea
        id="campus-intro-body"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={3}
        maxLength={500}
        className="w-full mt-3 bg-canvas border border-line-input rounded-btn px-3 py-2 text-[14px] text-tx-primary placeholder:text-tx-meta focus:border-accent focus:outline-none resize-none min-h-[80px]"
      />
      <div className="flex items-center gap-3 mt-2.5 flex-wrap">
        <button
          type="button"
          onClick={() => void save()}
          disabled={busy || !body.trim()}
          className="inline-flex items-center justify-center px-4 rounded-btn min-h-[40px] text-[14px] font-semibold bg-accent text-on-accent hover:brightness-110 transition duration-state disabled:opacity-50 disabled:pointer-events-none"
        >
          {busy ? "Saving…" : "Save intro"}
        </button>
        {msg && <span className="text-[12.5px] text-tx-meta" role="status">{msg}</span>}
      </div>
    </section>
  );
}
