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
