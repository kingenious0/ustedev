"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function JoinButton({ communityId, initialJoined }: { communityId: string; initialJoined: boolean }) {
  const router = useRouter();
  const [joined, setJoined] = useState(initialJoined);
  const [busy, setBusy] = useState(false);
  async function toggle() {
    if (busy) return;
    setBusy(true);
    const prev = joined;
    setJoined(!prev);
    try {
      const res = await fetch("/api/communities/join", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ community_id: communityId }),
      });
      if (res.status === 401) { setJoined(prev); router.push("/login"); return; }
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) { setJoined(prev); return; }
      setJoined(data.joined);
      router.refresh();
    } catch { setJoined(prev); } finally { setBusy(false); }
  }
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={joined}
      className={`inline-flex items-center justify-center px-3 py-[5px] rounded-btn border text-[13.5px] leading-[20px] min-h-[36px] transition-colors duration-state ${
        joined ? "text-tx-strong" : "text-tx-body hover:text-tx-primary"
      } ${busy ? "opacity-60" : ""}`}
      style={joined ? { background: "var(--segment-active)", borderColor: "var(--border-emphasis)" } : { borderColor: "var(--border-input)", background: "var(--canvas)" }}
    >
      {joined ? "Joined" : "Join"}
    </button>
  );
}

export function FollowButton({ followeeId, initialFollowing }: { followeeId: string; initialFollowing: boolean }) {
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [busy, setBusy] = useState(false);
  async function toggle() {
    if (busy) return;
    setBusy(true);
    const prev = following;
    setFollowing(!prev);
    try {
      const res = await fetch("/api/follows", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ followee_id: followeeId }),
      });
      if (res.status === 401) { setFollowing(prev); router.push("/login"); return; }
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) { setFollowing(prev); return; }
      setFollowing(data.following);
      router.refresh();
    } catch { setFollowing(prev); } finally { setBusy(false); }
  }
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={following}
      className={`inline-flex items-center justify-center px-4 rounded-btn text-[14px] font-semibold min-h-[40px] transition duration-state ${
        following
          ? "border border-line-input text-tx-body hover:text-tx-primary"
          : "bg-accent text-on-accent hover:brightness-110"
      } ${busy ? "opacity-60" : ""}`}
    >
      {following ? "Following" : "Follow"}
    </button>
  );
}
