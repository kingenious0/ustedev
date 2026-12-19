"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "./icons";

interface Props {
  targetType: "post" | "secret" | "comment";
  targetId: string;
  score: number;
  vote: number | null;
  layout?: "vertical" | "horizontal";
  allowDownvote?: boolean;
}

export function VotePill({ targetType, targetId, score, vote, layout = "vertical", allowDownvote = true }: Props) {
  const router = useRouter();
  const [curScore, setCurScore] = useState(score);
  const [curVote, setCurVote] = useState<number | null>(vote);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState(false);
  const [error, setError] = useState("");
  const prevScore = useRef(score);
  // Synchronous guard: state updates don't apply between two clicks in the
  // same frame, which let a fast double-tap create then immediately toggle
  // the vote off again ("my upvote disappeared").
  const busyRef = useRef(false);

  useEffect(() => {
    if (prevScore.current !== curScore) {
      prevScore.current = curScore;
      setFlash(true);
      const t = setTimeout(() => setFlash(false), 160);
      return () => clearTimeout(t);
    }
  }, [curScore]);

  async function cast(raw: 1 | -1) {
    if (busyRef.current) return;
    busyRef.current = true;
    // Native tap feedback (fire-and-forget, never blocks the request).
    void (async () => {
      try {
        const { Capacitor } = await import("@capacitor/core");
        if (!Capacitor.isNativePlatform()) return;
        const { Haptics, ImpactStyle } = await import("@capacitor/haptics");
        await Haptics.impact({ style: ImpactStyle.Light });
      } catch { /* not native */ }
    })();
    const value = raw === -1 && !allowDownvote ? 1 : raw;
    const prevS = curScore;
    const prevV = curVote;
    let nextVote: number | null = value;
    let nextScore = curScore;
    if (curVote === value) { nextVote = null; nextScore = curScore - value; }
    else if (curVote !== null) nextScore = curScore + (value - curVote);
    else nextScore = curScore + value;
    setCurVote(nextVote);
    setCurScore(nextScore);
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ target_id: targetId, target_type: targetType, value, allow_downvote: allowDownvote }),
      });
      if (res.status === 401) { setCurScore(prevS); setCurVote(prevV); router.push("/login"); return; }
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) {
        setCurScore(prevS);
        setCurVote(prevV);
        setError("Couldn't vote — try again");
        setTimeout(() => setError(""), 2600);
        return;
      }
      setCurScore(data.score);
      setCurVote(data.vote);
    } catch {
      setCurScore(prevS);
      setCurVote(prevV);
      setError("Couldn't vote — try again");
      setTimeout(() => setError(""), 2600);
    } finally {
      setBusy(false);
      busyRef.current = false;
    }
  }

  const isHorizontal = layout === "horizontal";
  const btnCls = (dir: 1 | -1) =>
    isHorizontal
      ? `inline-flex items-center justify-center h-8 min-w-[30px] px-1.5 rounded-[6px] transition-colors duration-state ${
          curVote === dir ? "" : "text-tx-meta hover:text-accent"
        }`
      : `inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-btn transition-colors duration-state ${
          curVote === dir ? "text-accent" : "text-tx-meta hover:text-accent"
        }`;
  const activeStyle = (dir: 1 | -1) =>
    curVote === dir ? { background: "var(--badge-collab-bg)", color: "var(--accent)" } : undefined;

  const up = (
    <button type="button" aria-label="Upvote" aria-pressed={curVote === 1} onClick={() => cast(1)} className={btnCls(1)} style={activeStyle(1)}>
      <Icon name="chevronUp" size={16} />
    </button>
  );
  const down = allowDownvote ? (
    <button type="button" aria-label="Downvote" aria-pressed={curVote === -1} onClick={() => cast(-1)} className={btnCls(-1)} style={activeStyle(-1)}>
      <Icon name="chevronDown" size={16} />
    </button>
  ) : null;
  const scoreEl = (
    <span className={`font-mono text-[13px] font-medium px-0.5 transition-colors duration-state ${flash ? "text-accent" : "text-tx-primary"}`}>{curScore}</span>
  );

  if (isHorizontal) {
    return (
      <span className="inline-flex flex-col shrink-0">
        <span className="inline-flex items-center h-8 bg-raised border border-line rounded-btn px-0.5" aria-label={`Score ${curScore}`}>
          {up}
          {scoreEl}
          {down}
        </span>
        {error && (
          <span role="alert" className="text-[11px] leading-[14px] mt-1 whitespace-nowrap" style={{ color: "var(--badge-error-text)" }}>{error}</span>
        )}
      </span>
    );
  }
  return (
    <span className="inline-flex flex-col items-center bg-raised border border-line rounded-btn px-0.5 py-0.5 w-[52px]">
      {up}
      {scoreEl}
      {down}
    </span>
  );
}
