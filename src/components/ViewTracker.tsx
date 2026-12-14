"use client";

import { useEffect, useRef } from "react";

/** Counts a deduped post view once per mount (server dedupes per viewer). */
export function ViewTracker({ postId }: { postId: string }) {
  const fired = useRef(false);
  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    fetch(`/api/posts/${postId}/view`, { method: "POST", keepalive: true }).catch(() => undefined);
  }, [postId]);
  return null;
}

/** Counts a profile view once per mount. The server dedupes per viewer per day. */
export function ProfileViewTracker({ profileUserId }: { profileUserId: string }) {
  const fired = useRef(false);
  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    fetch("/api/profile/view", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ profile_user_id: profileUserId }),
      keepalive: true,
    }).catch(() => undefined);
  }, [profileUserId]);
  return null;
}
