"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function JoinButton({
  communityId,
  initialJoined,
  initialNotify = false,
  communitySlug,
  showNotifyPrompt = false,
}: {
  communityId: string;
  initialJoined: boolean;
  initialNotify?: boolean;
  communitySlug?: string;
  showNotifyPrompt?: boolean;
}) {
  const router = useRouter();
  const [joined, setJoined] = useState(initialJoined);
  const [notify, setNotify] = useState(initialNotify);
  const [busy, setBusy] = useState(false);
  const [promptOpen, setPromptOpen] = useState(false);

  async function setNotifyPref(next: boolean) {
    setNotify(next);
    try {
      const res = await fetch("/api/communities/join", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ community_id: communityId, notify_new_posts: next }),
      });
      if (!res.ok) setNotify(!next);
    } catch {
      setNotify(!next);
    }
  }

  async function toggle() {
    if (busy) return;
    setBusy(true);
    const prev = joined;
    setJoined(!prev);
    try {
      const res = await fetch("/api/communities/join", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ community_id: communityId, notify_new_posts: false }),
      });
      if (res.status === 401) { setJoined(prev); router.push("/login"); return; }
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) { setJoined(prev); return; }
      setJoined(!!data.joined);
      setNotify(!!data.notifyNewPosts);
      if (data.joined && showNotifyPrompt && !prev) setPromptOpen(true);
      if (!data.joined) setPromptOpen(false);
      router.refresh();
    } catch { setJoined(prev); } finally { setBusy(false); }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex items-center gap-2 flex-wrap">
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
        {joined && showNotifyPrompt && !promptOpen && (
          <button
            type="button"
            onClick={() => setNotifyPref(!notify)}
            className="inline-flex items-center gap-2 min-h-[36px] px-2 text-[12.5px] text-tx-meta hover:text-tx-primary transition-colors duration-state"
            aria-pressed={notify}
            aria-label={notify ? "Turn off new post notifications for this community" : "Turn on new post notifications for this community"}
            title={notify ? "New post notifications on" : "New post notifications off"}
          >
            <span className={`inline-flex h-5 w-9 items-center rounded-full border transition-colors duration-state ${notify ? "bg-accent border-accent" : "bg-canvas border-line-input"}`}>
              <span className={`h-3.5 w-3.5 rounded-full bg-white transition-transform duration-state ${notify ? "translate-x-[18px]" : "translate-x-[2px]"}`} />
            </span>
            <span>{notify ? "Post alerts on" : "Post alerts off"}</span>
          </button>
        )}
      </div>

      {joined && promptOpen && (
        <div className="rounded-btn border border-line bg-surface px-3 py-2.5 text-[13px] text-tx-body max-w-[320px]">
          <p className="text-tx-primary font-medium">Get notified when someone posts in c/{communitySlug ?? "this community"}?</p>
          <p className="text-tx-meta mt-1 text-[12.5px]">Default is off. You can change this anytime.</p>
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={async () => { await setNotifyPref(true); setPromptOpen(false); }}
              className="inline-flex items-center min-h-[32px] px-3 rounded-btn bg-accent text-on-accent text-[12.5px] font-semibold"
            >
              Turn on
            </button>
            <button
              type="button"
              onClick={() => { setPromptOpen(false); setNotify(false); }}
              className="inline-flex items-center min-h-[32px] px-3 rounded-btn border border-line-input text-[12.5px] text-tx-body"
            >
              Not now
            </button>
          </div>
        </div>
      )}
    </div>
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
