"use client";

import { useRef, useState } from "react";
import { Icon } from "./icons";
import { formatCompactCount } from "@/lib/format";

/**
 * Poll voting: one vote per voter, changeable — signed-in or signed-out
 * (guests vote under a random per-browser token; see /api/votes). Counts +
 * % are always visible (the hype), voter identities stay server-side.
 */
export function PollVote({
  postId,
  options,
  initialCounts,
  initialMine,
  isLoggedIn,
}: {
  postId: string;
  options: string[];
  initialCounts: number[];
  initialMine: number | null;
  isLoggedIn: boolean;
}) {
  const [counts, setCounts] = useState<number[]>(initialCounts);
  const [mine, setMine] = useState<number | null>(initialMine);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  async function vote(option: number) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ target_id: postId, target_type: "post", value: 1, allow_downvote: false, poll_option: option }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return;
      if (Array.isArray(data.pollCounts)) setCounts(data.pollCounts);
      setMine(typeof data.pollOption === "number" ? data.pollOption : null);
    } catch {
      /* keep prior state */
    } finally {
      setBusy(false);
      busyRef.current = false;
    }
  }

  const total = counts.reduce((a, b) => a + (b || 0), 0);
  return (
    <div className="mt-3 flex flex-col gap-1.5" role="group" aria-label="Poll options">
      {options.map((opt, i) => {
        const count = counts[i] ?? 0;
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
        const isMine = mine === i;
        return (
          <button
            key={i}
            type="button"
            onClick={() => void vote(i)}
            disabled={busy}
            aria-pressed={mine !== null && isMine}
            className={`relative overflow-hidden w-full text-left rounded-btn border px-3 py-2 min-h-[40px] text-[14px] transition-colors duration-state disabled:opacity-60 ${
              isMine ? "border-line-emphasis text-tx-strong" : "border-line-input text-tx-body hover:border-line-emphasis hover:text-tx-primary"
            }`}
            style={{ background: "var(--canvas)" }}
          >
            {total > 0 && (
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 transition-[width] duration-state"
                style={{ width: `${pct}%`, background: isMine ? "var(--badge-collab-bg)" : "var(--segment-active)" }}
              />
            )}
            <span className="relative flex items-center gap-2">
              <span className="flex-1 min-w-0 truncate">{opt}</span>
              {isMine && <Icon name="check" size={14} className="text-accent shrink-0" />}
              <span className="font-mono text-[12px] tabular-nums shrink-0 text-tx-meta">{formatCompactCount(count)}</span>
              <span className={`font-mono text-[12px] tabular-nums shrink-0 ${isMine ? "text-tx-strong" : "text-tx-meta"}`}>{pct}%</span>
            </span>
          </button>
        );
      })}
      <p className="text-[12px] text-tx-meta">
        {formatCompactCount(total)} {total === 1 ? "vote" : "votes"}
        {!isLoggedIn && mine === null && <span> · tap to vote, no sign-in needed</span>}
      </p>
    </div>
  );
}
