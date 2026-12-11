"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  targetType: "post" | "secret";
  targetId: string;
  score: number;
  vote: number | null;
  layout?: "column" | "row";
  allowDownvote?: boolean;
}

export function VoteControl({ targetType, targetId, score, vote, layout = "column", allowDownvote = true }: Props) {
  const router = useRouter();
  const [curScore, setCurScore] = useState(score);
  const [curVote, setCurVote] = useState<number | null>(vote);
  const [busy, setBusy] = useState(false);

  async function cast(raw: 1 | -1) {
    if (busy) return;
    const value = raw === -1 && !allowDownvote ? 1 : raw;
    const prevScore = curScore;
    const prevVote = curVote;
    // optimistic toggle math
    let nextVote: number | null = value;
    let nextScore = curScore;
    if (curVote === value) { nextVote = null; nextScore = curScore - value; }
    else if (curVote !== null) { nextScore = curScore + (value - curVote); }
    else { nextScore = curScore + value; }
    setCurVote(nextVote);
    setCurScore(nextScore);
    setBusy(true);
    try {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ target_id: targetId, target_type: targetType, value, allow_downvote: allowDownvote }),
      });
      if (res.status === 401) { setCurScore(prevScore); setCurVote(prevVote); router.push("/login"); return; }
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) { setCurScore(prevScore); setCurVote(prevVote); return; }
      setCurScore(data.score);
      setCurVote(data.vote);
    } catch {
      setCurScore(prevScore);
      setCurVote(prevVote);
    } finally {
      setBusy(false);
    }
  }

  const btn = (dir: 1 | -1) => (
    <button
      type="button"
      aria-label={dir === 1 ? "Upvote" : "Downvote"}
      onClick={() => cast(dir)}
      className={`font-label text-[13px] leading-none px-1 py-1 transition-colors duration-state-change ease-state-change ${
        curVote === dir ? "text-accent" : "text-text-action hover:text-accent"
      }`}
    >
      {dir === 1 ? "▲" : "▼"}
    </button>
  );

  if (layout === "row") {
    return (
      <span className="inline-flex items-center gap-1">
        {btn(1)}
        <span className="font-label text-label-md text-text-secondary min-w-[20px] text-center">{curScore}</span>
        {allowDownvote && btn(-1)}
      </span>
    );
  }
  return (
    <span className="flex flex-col items-center gap-0 py-1">
      {btn(1)}
      <span className="font-label text-label-md text-text-secondary">{curScore}</span>
      {allowDownvote && btn(-1)}
    </span>
  );
}
