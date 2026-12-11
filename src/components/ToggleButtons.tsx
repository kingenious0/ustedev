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
    <button type="button" onClick={toggle} disabled={busy} className={`font-label text-label-md transition-colors duration-state-change ease-state-change ${joined ? "text-text-meta hover:text-danger" : "text-accent hover:text-text-primary"}`}>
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
    <button type="button" onClick={toggle} disabled={busy} className={`font-label text-label-md transition-colors duration-state-change ease-state-change ${following ? "text-text-meta hover:text-danger" : "text-accent hover:text-text-primary"}`}>
      {following ? "Following" : "Follow"}
    </button>
  );
}
