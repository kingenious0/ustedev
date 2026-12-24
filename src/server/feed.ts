/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  listPosts, getUsersByIds, getCommunitiesByIds, getVotesFor, listAttachmentsFor,
  getSavesFor, getHiddenKeySet, listMemberships, getPollCounts, findVote, getViewCountsForPosts,
} from "./repos";
import { tables } from "./appwrite";
import { getSealedPostAuthorsFor } from "./sealed";
import { getGuestPollVoterId } from "./auth";
import type { Users, Posts } from "./generated/appwrite/types";
import type { RowProps } from "@/components/PostCard";

export type FeedFilter = "all" | "gist" | "questions" | "polls" | "projects";
export type FeedSort = "new" | "hot" | "top";

const PAGE_LIMIT = 15;

function hotScore(score: number, createdIso: string): number {
  const ageH = Math.max(0, (Date.now() - new Date(createdIso).getTime()) / 3600000);
  return score / Math.pow(ageH + 2, 1.5);
}

/**
 * One feed page of render-ready PostRow props for the viewer.
 * Shared by the home page (first page, SSR) and /api/feed (append pagination).
 * Sealed anonymous authorship stays server-side; view counts are author-only.
 */
export async function getFeedPage(opts: {
  viewer: Users | null;
  filter: FeedFilter;
  sort: FeedSort;
  page: number;
  view?: string;
}): Promise<{ items: RowProps[]; hasMore: boolean; following: boolean; canFollowView: boolean }> {
  const { viewer, filter, sort, page } = opts;
  const typesForFilter: Record<FeedFilter, string[] | undefined> = {
    all: ["post", "poll", "question", "project", "discussion"],
    gist: ["post", "discussion"],
    questions: ["question"],
    polls: ["poll"],
    projects: ["project"],
  };
  const limit = PAGE_LIMIT;
  const isHot = sort === "hot";

  // Following view: only content from people you follow or communities you joined.
  const [followRes, membershipsForView] = viewer
    ? await Promise.all([
        tables.follows.list({ queries: (q: any) => [q.equal("follower_id", viewer.$id), q.limit(500)] }).catch(() => ({ rows: [] as any[] })),
        listMemberships(viewer.$id).catch(() => ({ rows: [] as any[] })),
      ])
    : [{ rows: [] as any[] }, { rows: [] as any[] }];
  const followedIds = new Set((followRes.rows as any[]).map((r) => String(r.followee_id)));
  const joinedCommunityIds = new Set((membershipsForView.rows as any[]).map((m) => String(m.community_id)));
  const canFollowView = !!viewer && (followedIds.size > 0 || joinedCommunityIds.size > 0);
  const following = canFollowView && opts.view === "following";

  const postsRes = await listPosts({
    types: typesForFilter[filter],
    sort: sort === "top" ? "top" : "new",
    limit: isHot ? (following ? 200 : 50) : limit,
    offset: isHot ? 0 : page * limit,
  });

  let posts = postsRes.rows;
  const hiddenKeys = await getHiddenKeySet(viewer?.$id ?? null);
  if (hiddenKeys.size > 0) {
    posts = posts.filter((p) => !hiddenKeys.has(`post:${p.$id}`) && !hiddenKeys.has(`secret:${p.$id}`));
  }
  if (following) {
    posts = posts.filter((p) => (p.author_id ? followedIds.has(p.author_id) : false) || (p.community_id ? joinedCommunityIds.has(p.community_id) : false));
  }
  type Item = { at: string; score: number; post: Posts };
  let items: Item[] = posts.map((p) => ({ at: p.$createdAt, score: p.upvotes ?? 0, post: p }));
  if (isHot) {
    // All-feed nudge: anonymous posts rank slightly above equally-hot named ones (recency still dominates).
    const rank = (i: Item) => hotScore(i.score, i.at) * (i.post.is_anonymous && filter === "all" ? 1.15 : 1);
    items.sort((a, b) => rank(b) - rank(a));
    items = items.slice(page * limit, page * limit + limit);
    posts = items.map((i) => i.post);
  } else if (sort === "top") {
    items.sort((a, b) => b.score - a.score || b.at.localeCompare(a.at));
  } else {
    items.sort((a, b) => b.at.localeCompare(a.at));
  }
  // Pinned posts always lead the feed; the chosen sort orders the rest
  // (default "new" = newest first, so fresh posts are never buried).
  const pinnedItems = items.filter((i) => i.post.is_pinned);
  if (pinnedItems.length > 0) {
    items = [...pinnedItems, ...items.filter((i) => !i.post.is_pinned)];
    posts = items.map((i) => i.post);
  }
  const hasMore = items.length === limit;

  const [viewerMembershipsRes, authors, communities, postVotes, postAttachments, postSaves] = await Promise.all([
    viewer ? listMemberships(viewer.$id) : Promise.resolve({ rows: [] as Awaited<ReturnType<typeof listMemberships>>["rows"] }),
    getUsersByIds(posts.map((p) => p.author_id ?? "")),
    getCommunitiesByIds(posts.map((p) => p.community_id ?? "")),
    getVotesFor(viewer?.$id ?? null, "post", posts.map((p) => p.$id)),
    listAttachmentsFor("post", posts.map((p) => p.$id)),
    getSavesFor(viewer?.$id ?? null, "post", posts.map((p) => p.$id)),
  ]);
  // Poll counts + viewer's own poll choice (counts-only data crosses to the client).
  const pollPosts = posts.filter((p) => p.type === "poll");
  const pollCountsById = new Map<string, number[]>();
  const myPollOptionById = new Map<string, number | null>();
  if (pollPosts.length > 0) {
    const countsList = await Promise.all(pollPosts.map((p) => getPollCounts(p.$id)));
    pollPosts.forEach((p, i) => pollCountsById.set(p.$id, countsList[i]));
    // Signed-in: account vote. Signed-out: guest-token vote (same browser).
    const pollVoterId = viewer?.$id ?? (await getGuestPollVoterId().catch(() => null));
    if (pollVoterId) {
      const mine = await Promise.all(pollPosts.map((p) => findVote(pollVoterId, "post", p.$id).catch(() => null)));
      pollPosts.forEach((p, i) => myPollOptionById.set(p.$id, (mine[i] as any)?.poll_option ?? null));
    }
  }
  // Public alias snapshots for anonymous rows (sealed lookup stays server-side).
  const sealedAliases = await getSealedPostAuthorsFor(posts.filter((p) => p.is_anonymous).map((p) => p.$id)).catch(() => new Map());
  // Inline view counts are author-only: only the viewer's own posts get
  // counts fetched (and sent to the client). Sealed lookup stays server-side
  // so anonymous authorship is never exposed by this check.
  const ownPostIds = viewer
    ? posts.filter((p) => (p.is_anonymous ? sealedAliases.get(p.$id)?.author_id === viewer.$id : p.author_id === viewer.$id)).map((p) => p.$id)
    : [];
  const viewCounts = ownPostIds.length ? await getViewCountsForPosts(ownPostIds).catch(() => new Map()) : new Map<string, number>();

  const rowProps = { isLoggedIn: !!viewer, viewerId: viewer?.$id ?? null, viewerIsAdmin: viewer?.role === "admin" || !!viewer?.is_founder };
  const viewerRoleByCommunity = new Map(viewerMembershipsRes.rows.map((m) => [m.community_id, m.role ?? "member"] as const));
  const canModeratePost = (p: Posts) =>
    !!viewer && (viewer.role === "admin" || !!viewer.is_founder || (p.community_id ? communities.get(p.community_id)?.created_by === viewer.$id || viewerRoleByCommunity.get(p.community_id) === "admin" : false));

  const feedItems: RowProps[] = items.map((item) => ({
    post: item.post,
    author: item.post.is_anonymous ? null : authors.get(item.post.author_id ?? "") ?? null,
    aliasName: item.post.is_anonymous ? sealedAliases.get(item.post.$id)?.alias_name ?? null : null,
    viewCount: viewCounts.get(item.post.$id) ?? 0,
    community: item.post.community_id ? communities.get(item.post.community_id) ?? null : null,
    vote: postVotes.get(item.post.$id) ?? null,
    attachments: postAttachments.get(item.post.$id) ?? [],
    saved: postSaves.get(item.post.$id) ?? false,
    pollCounts: pollCountsById.get(item.post.$id) ?? null,
    myPollOption: myPollOptionById.get(item.post.$id) ?? null,
    ...rowProps,
    canPin: canModeratePost(item.post),
    canModerateCommunity: canModeratePost(item.post),
  }));

  return { items: feedItems, hasMore, following, canFollowView };
}
