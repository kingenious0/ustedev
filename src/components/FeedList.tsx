"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PostRow, type RowProps } from "./PostCard";
import { EmptyState, Card, Spinner } from "./ui";
import { Ted } from "./Ted";
import type { FeedFilter, FeedSort } from "@/server/feed";

/**
 * Feed list with append pagination: the next page is fetched from /api/feed
 * and appended in place (no full-page navigation, no scroll reset), with a
 * spinner on the button and auto-load as the sentinel nears the viewport.
 */
export function FeedList({
  initialItems,
  initialHasMore,
  filter,
  sort,
  following,
}: {
  initialItems: RowProps[];
  initialHasMore: boolean;
  filter: FeedFilter;
  sort: FeedSort;
  following: boolean;
}) {
  const [items, setItems] = useState(initialItems);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const pageRef = useRef(0);
  const hasMoreRef = useRef(initialHasMore);
  const loadingRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMoreRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError("");
    try {
      const qs = new URLSearchParams({ filter, sort, page: String(pageRef.current + 1) });
      if (following) qs.set("view", "following");
      const res = await fetch(`/api/feed?${qs.toString()}`);
      if (!res.ok) throw new Error(`feed ${res.status}`);
      const data = (await res.json()) as { items?: RowProps[]; hasMore?: boolean };
      const next = data.items ?? [];
      setItems((prev) => {
        const seen = new Set(prev.map((i) => i.post.$id));
        return [...prev, ...next.filter((i) => !seen.has(i.post.$id))];
      });
      pageRef.current += 1;
      const more = !!data.hasMore;
      hasMoreRef.current = more;
      setHasMore(more);
    } catch {
      setError("Couldn't load more — tap to try again.");
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [filter, sort, following]);

  // Auto-load when the sentinel approaches the viewport (also re-checked
  // after each append, since appending pushes the sentinel further down).
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => { if (entries[0]?.isIntersecting) void loadMore(); },
      { rootMargin: "600px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [loadMore, hasMore, items.length]);

  useEffect(() => {
    if (loading || !hasMore) return;
    const el = sentinelRef.current;
    if (el && el.getBoundingClientRect().top < window.innerHeight + 600) void loadMore();
  }, [loading, hasMore, items.length, loadMore]);

  return (
    <>
      <Card className="overflow-hidden">
        {items.length === 0 ? (
          <EmptyState
            title={following ? "Nothing from people you follow yet." : "Nothing here yet. Be the first."}
            body={following ? "Follow students or join communities and their posts land here." : "Post something, start a poll, or ask the campus a question."}
          />
        ) : (
          items.map((item) => <PostRow key={item.post.$id} {...item} />)
        )}
      </Card>

      {items.length > 0 && (
        hasMore ? (
          <div className="py-5 text-center" ref={sentinelRef}>
            <button
              type="button"
              onClick={() => void loadMore()}
              disabled={loading}
              aria-live="polite"
              className="inline-flex items-center gap-2 min-h-[44px] px-3 text-accent text-[14px] font-medium hover:brightness-110 disabled:opacity-60 transition duration-state"
            >
              {loading ? (<><Spinner size={16} /> Loading…</>) : "Load more"}
            </button>
            {error && <p className="text-[13px] text-tx-meta mt-1" role="alert">{error}</p>}
          </div>
        ) : (
          <div className="py-10 flex flex-col items-center gap-3">
            <Ted state="idle" size={52} />
            <p className="text-[14px] text-tx-meta">You&apos;re all caught up</p>
          </div>
        )
      )}
    </>
  );
}
