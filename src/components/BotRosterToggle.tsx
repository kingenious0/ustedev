"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/** Per-bot pause/resume button for the Bot Roster (founder analytics). */
export function BotRosterToggle({ botUserId, initialPaused }: { botUserId: string; initialPaused: boolean }) {
  const router = useRouter();
  const [paused, setPaused] = useState(initialPaused);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/moderation/bots", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ botUserId, paused: !paused }),
      });
      if (!res.ok) return;
      setPaused(!paused);
      router.refresh();
    } catch {
      /* keep current state */
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={paused}
      aria-label={paused ? "Resume this bot" : "Pause this bot"}
      className={`inline-flex items-center justify-center px-3 rounded-btn min-h-[36px] text-[12.5px] font-semibold border transition-colors duration-state disabled:opacity-60 ${paused ? "bg-accent text-on-accent border-accent hover:brightness-110" : "text-tx-body border-line-input hover:text-tx-primary hover:border-line-emphasis"}`}
    >
      {busy ? "…" : paused ? "Resume" : "Pause"}
    </button>
  );
}
