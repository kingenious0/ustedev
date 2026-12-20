/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { getCurrentUser } from "@/server/auth";
import { listPosts, getUsersByIds, getCommunitiesByIds, getVotesFor, listAttachmentsFor, getSavesFor, getHiddenKeySet, getWelcomeAnnouncement, listMemberships, getPollCounts, findVote, getViewCountsForPosts } from "@/server/repos";
import { WelcomeModal } from "@/components/Welcome";
import { PostRow } from "@/components/PostCard";
import { EmptyState, Card } from "@/components/ui";
import { Avatar } from "@/components/Avatar";
import { RailSlot } from "@/components/RailSlot";
import { FeedPostFab } from "@/components/FeedPostFab";
import { Icon } from "@/components/icons";
import { Ted } from "@/components/Ted";
import { DensityToggle } from "@/components/DensityToggle";
import { isBlankValue } from "@/lib/format";
import type { Posts } from "@/server/generated/appwrite/types";
import { getAppConfig, getSealedPostAuthorsFor } from "@/server/sealed";
import { BrandLockup } from "@/components/BrandLockup";
import { tables } from "@/server/appwrite";

export const dynamic = "force-dynamic";

type Filter = "all" | "gist" | "questions" | "polls" | "projects";
type Sort = "hot" | "new" | "top";

function hotScore(score: number, createdIso: string): number {
  const ageH = Math.max(0, (Date.now() - new Date(createdIso).getTime()) / 3600000);
  return score / Math.pow(ageH + 2, 1.5);
}

export default async function HomePage({ searchParams }: { searchParams: Promise<{ filter?: string; sort?: string; page?: string; view?: string }> }) {
  const sp = await searchParams;
  // Legacy filter values land on the unified feed: discussion/posts → Gist, secrets → All.
  const legacy: Record<string, string> = { discussion: "gist", posts: "gist", secrets: "all" };
  const rawFilter = legacy[sp.filter ?? ""] ?? sp.filter;
  const filter: Filter = (["gist", "questions", "polls", "projects"].includes(rawFilter ?? "") ? rawFilter : "all") as Filter;
  const sort: Sort = sp.sort === "top" || sp.sort === "new" ? sp.sort : "hot";
  const page = Math.max(0, parseInt(sp.page ?? "0", 10) || 0);
  const viewer = await getCurrentUser();

  const typesForFilter: Record<Filter, string[] | undefined> = {
    all: ["post", "poll", "question", "project", "discussion"],
    gist: ["post", "discussion"],
    questions: ["question"],
    polls: ["poll"],
    projects: ["project"],
  };
  const limit = 15;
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
  const following = canFollowView && sp.view === "following";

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
    if (viewer) {
      const mine = await Promise.all(pollPosts.map((p) => findVote(viewer.$id, "post", p.$id).catch(() => null)));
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
  const announcement = await getWelcomeAnnouncement().catch(() => null);
  const campusIntro = await getAppConfig<{ body?: string; active?: boolean }>("campus_intro").catch(() => ({ body: "", active: true }));
  // Welcome modal: anyone who hasn't posted yet (new joiners AND pre-existing lurkers), once per user.
  const isNewMember = !!viewer && (viewer.post_count ?? 0) === 0;

  const mk = (f: string, s: string, keepView = false) => `/?filter=${f}&sort=${s}${keepView && following ? "&view=following" : ""}`;
  const segCls = (active: boolean) =>
    `px-3 py-1 rounded-md text-[14px] leading-[20px] min-h-[32px] inline-flex items-center transition-colors duration-state ${active ? "text-tx-strong font-medium" : "text-tx-body hover:text-tx-primary"}`;
  const segStyle = (active: boolean) => (active ? { background: "var(--segment-active)" } : undefined);
  const hasMore = items.length === limit;
  const rowProps = { isLoggedIn: !!viewer, viewerId: viewer?.$id ?? null, viewerIsAdmin: viewer?.role === "admin" || !!viewer?.is_founder };
  const viewerRoleByCommunity = new Map(viewerMembershipsRes.rows.map((m) => [m.community_id, m.role ?? "member"] as const));
  const canModeratePost = (p: Posts) =>
    !!viewer && (viewer.role === "admin" || !!viewer.is_founder || (p.community_id ? communities.get(p.community_id)?.created_by === viewer.$id || viewerRoleByCommunity.get(p.community_id) === "admin" : false));

  const composerIconBtn =
    "inline-flex items-center justify-center w-10 h-10 rounded-btn border border-line-input text-tx-meta hover:text-tx-primary hover:border-line-emphasis transition-colors duration-state shrink-0";

  return (
    <div>
      {campusIntro.active !== false && campusIntro.body && (
        <Card className="px-4 py-3.5 mb-4">
          <p className="text-[14.5px] leading-[21px] text-tx-body whitespace-pre-line">{campusIntro.body}</p>
        </Card>
      )}

      {/* Composer (signed in) / join strip (signed out) */}
      {viewer ? (
        <Card className="px-3 sm:px-4 py-3.5 flex items-center gap-2 sm:gap-3 overflow-hidden">
          <Link href={`/u/${viewer.username}`} aria-label="Your profile" className="shrink-0"><Avatar username={viewer.username} url={viewer.avatar_url} size={36} /></Link>
          <Link
            href="/submit?type=post"
            className="flex-1 min-w-0 min-h-[40px] inline-flex items-center px-3 sm:px-3.5 rounded-btn border border-line-input bg-canvas text-tx-meta text-[14.5px] hover:border-line-emphasis transition-colors duration-state truncate"
          >
            What&apos;s the gist? Say it. No name attached.
          </Link>
          <Link href="/submit?type=post" aria-label="New text post" className={`hidden sm:inline-flex ${composerIconBtn}`}><Icon name="image" size={17} /></Link>
          <Link href="/submit?type=poll" aria-label="New poll" className={`hidden sm:inline-flex ${composerIconBtn}`}><Icon name="barChart" size={17} /></Link>
          <Link href="/submit?type=project" aria-label="New project" className={`hidden sm:inline-flex ${composerIconBtn} !border-[var(--badge-collab-border)] text-accent`} style={{ background: "var(--badge-collab-bg)" }}><Icon name="cube" size={17} /></Link>
        </Card>
      ) : (
        <Card className="px-4 py-4 flex items-center gap-4 flex-wrap">
          <Ted state="idle" size={52} />
          <div className="flex-1 min-w-[200px]">
            <BrandLockup width={240} />
            <p className="text-[14px] text-tx-body mt-2">The USTED campus feed. Post anonymously, ask anything, and show what you build.</p>
          </div>
          <Link href="/signup" className="inline-flex items-center bg-accent text-on-accent font-semibold text-[14px] px-5 py-2.5 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state">
            Join UsteDev
          </Link>
        </Card>
      )}

      {/* For you / Following + sort + filter row */}
      <div className="flex items-center justify-between gap-3 mt-5 mb-3 flex-wrap">
        <div className="inline-flex items-center gap-1 rounded-[9px] border border-line p-[3px]" style={{ background: "var(--segment-bg)" }} role="tablist" aria-label="Feed view">
          <Link href={mk(filter, sort)} role="tab" aria-selected={!following} className={segCls(!following)} style={segStyle(!following)}>For you</Link>
          {/* Hidden until the viewer follows someone or joins a community. */}
          {canFollowView && (
            <Link href={`/?filter=${filter}&sort=${sort}&view=following`} role="tab" aria-selected={following} className={segCls(following)} style={segStyle(following)}>Following</Link>
          )}
        </div>
        <div className="flex items-center gap-1 sm:gap-3">
          {(["all", "gist", "questions", "projects"] as Filter[]).map((f) => (
            <Link key={f} href={mk(f, sort, true)} className={`min-h-[32px] inline-flex items-center px-1 text-[14px] transition-colors duration-state ${filter === f ? "text-tx-strong font-medium" : "text-tx-meta hover:text-tx-primary"}`}>
              {f === "all" ? "All" : f === "gist" ? "Gist" : f === "questions" ? "Questions" : "Projects"}
            </Link>
          ))}
          <DensityToggle />
        </div>
      </div>

      {/* Feed list — one flat container */}
      <Card className="overflow-hidden">
        {items.length === 0 ? (
          <EmptyState title={following ? "Nothing from people you follow yet." : "Nothing here yet. Be the first."} body={following ? "Follow students or join communities and their posts land here." : "Post something, start a poll, or ask the campus a question."} />
        ) : (
          items.map((item) => (
            <PostRow
              key={item.post.$id}
              post={item.post}
              author={item.post.is_anonymous ? null : authors.get(item.post.author_id ?? "") ?? null}
              aliasName={item.post.is_anonymous ? sealedAliases.get(item.post.$id)?.alias_name ?? null : null}
              viewCount={viewCounts.get(item.post.$id) ?? 0}
              community={item.post.community_id ? communities.get(item.post.community_id) ?? null : null}
              vote={postVotes.get(item.post.$id) ?? null}
              attachments={postAttachments.get(item.post.$id) ?? []}
              saved={postSaves.get(item.post.$id) ?? false}
              pollCounts={pollCountsById.get(item.post.$id) ?? null}
              myPollOption={myPollOptionById.get(item.post.$id) ?? null}
              {...rowProps}
              canPin={canModeratePost(item.post)}
              canModerateCommunity={canModeratePost(item.post)}
            />
          ))
        )}
      </Card>

      {items.length > 0 && (
        hasMore ? (
          <div className="py-5 text-center">
            <Link href={`/?filter=${filter}&sort=${sort}&page=${page + 1}`} className="inline-flex items-center min-h-[44px] px-3 text-accent text-[14px] font-medium hover:brightness-110">Load more</Link>
          </div>
        ) : (
          <div className="py-10 flex flex-col items-center gap-3">
            <Ted state="idle" size={52} />
            <p className="text-[14px] text-tx-meta">You&apos;re all caught up</p>
          </div>
        )
      )}

      <FeedPostFab isLoggedIn={!!viewer} />
      <WelcomeModal show={isNewMember} username={viewer?.username ?? ""} userId={viewer?.$id ?? ""} message={announcement?.is_active ? announcement.body ?? null : null} />

      <RailSlot>
        <Card className="p-4">
          <h2 className="font-semibold text-tx-strong text-[14px] mb-2.5">About UsteDev</h2>
          <p className="text-[14px] leading-[21px] text-tx-body mb-3.5">The USTED campus feed. Post anonymously, ask anything, and show what you build.</p>
          <p className="text-[11px] leading-[16px] text-tx-meta mb-3.5">
            UsteDev is an independent, student-led community. Not affiliated with USTED/AAMUSTED.
          </p>
          <Link href={viewer ? "/communities" : "/signup"} className="w-full inline-flex items-center justify-center bg-accent text-on-accent font-semibold text-[14px] px-4 py-2.5 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state">
            Start a community
          </Link>
        </Card>
        <p className="text-[13px] text-tx-meta px-1">What you can&apos;t say in the group chat. Be honest, not cruel.</p>
      </RailSlot>
    </div>
  );
}
