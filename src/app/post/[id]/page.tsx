/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser, getGuestPollVoterId } from "@/server/auth";
import { getPost, getCommunityById, getUsersByIds, listComments, getVotesFor, listPosts, listAttachmentsFor, getSavesFor, listCollabTasks, findMembership, getPollCounts, findVote } from "@/server/repos";
import { getSealedPostAuthor, getSealedCommentAuthorsFor, isPostAuthor } from "@/server/sealed";
import { aliasColorIndex } from "@/server/aliases";
import { CollabTasks } from "@/components/CollabTasks";
import { timeAgo, isBlankValue } from "@/lib/format";
import { Avatar } from "@/components/Avatar";
import { VotePill } from "@/components/VotePill";
import { RowMenu } from "@/components/RowActions";
import { ShareButton } from "@/components/ShareButton";
import { CommentThread, CommentForm, AliasAvatar } from "@/components/Comments";
import { PollVote } from "@/components/PollVote";
import { buildCommentTree } from "@/server/comments";
import { Badge, Card, Tag, VerifiedBadge, FlairLabel } from "@/components/ui";
import { AttachmentList } from "@/components/AttachmentList";
import { RailSlot } from "@/components/RailSlot";
import { CollabHelpButton } from "@/components/CollabHelp";
import { MentionText } from "@/components/MentionText";
import { ViewTracker } from "@/components/ViewTracker";
import { tables } from "@/server/appwrite";
import { getPostViewsDaily } from "@/server/repos";
import { statusBadge } from "@/components/PostCard";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getPost(id).catch(() => null);
  // Anonymous posts share no body text and no author in OG tags; named posts keep a title/snippet.
  if (post?.is_anonymous && post.type !== "project") {
    return { title: "Anonymous post", description: "Posted anonymously in the USTED campus feed.", openGraph: { title: "Anonymous post", description: "Posted anonymously in the USTED campus feed." } };
  }
  const title = post?.title?.trim() ? post.title : post?.body?.trim() ? `${post.body.trim().slice(0, 60)}…` : "Post";
  return { title };
}

function ago(iso: string): string {
  const t = timeAgo(iso);
  return t === "now" ? "now" : `${t} ago`;
}

export default async function PostDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sort?: string }>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const sort = sp.sort === "new" || sp.sort === "old" ? sp.sort : "best";
  const viewer = await getCurrentUser();
  const post = await getPost(id);
  if (!post || post.is_removed) notFound();

  const isAnonymousPost = !!post.is_anonymous && post.type !== "project";
  const [authorMap, community, commentsRes, votes, attachmentsMap, shippedRes, saves, tasksRes, membership] = await Promise.all([
    post.author_id ? getUsersByIds([post.author_id]) : Promise.resolve(new Map()),
    post.community_id ? getCommunityById(post.community_id) : Promise.resolve(null),
    listComments("post", post.$id),
    getVotesFor(viewer?.$id ?? null, "post", [post.$id]),
    listAttachmentsFor("post", [post.$id]),
    post.author_id ? listPosts({ authorId: post.author_id, type: "project", status: "shipped", limit: 1 }) : Promise.resolve({ rows: [], total: 0 } as Awaited<ReturnType<typeof listPosts>>),
    getSavesFor(viewer?.$id ?? null, "post", [post.$id]),
    listCollabTasks(post.$id),
    viewer && post.community_id ? findMembership(viewer.$id, post.community_id) : Promise.resolve(null),
  ]);
  const viewerCanModeratePost = !!viewer && (viewer.role === "admin" || !!viewer.is_founder || community?.created_by === viewer.$id || membership?.role === "admin");
  const author = isAnonymousPost ? null : authorMap.get(post.author_id ?? "") ?? null;
  const attachments = attachmentsMap.get(post.$id) ?? [];
  const sealedOp = isAnonymousPost ? await getSealedPostAuthor(post.$id).catch(() => null) : null;
  const { findThreadAlias } = await import("@/server/aliases");
  const viewerAlias = viewer ? ((await findThreadAlias(post.$id, viewer.$id).catch(() => null)) ?? "") : "";
  const isAuthor = !!viewer && (await isPostAuthor(viewer.$id, post));
  const viewerIsOp = isAuthor && isAnonymousPost;
  const pollCounts = post.type === "poll" ? await getPollCounts(post.$id).catch(() => []) : [];
  const pollVoterId = viewer?.$id ?? (post.type === "poll" ? await getGuestPollVoterId().catch(() => null) : null);
  const myPollOption = post.type === "poll" && pollVoterId ? ((await findVote(pollVoterId, "post", post.$id).catch(() => null) as any)?.poll_option ?? null) : null;

  // Author-only post insights (views from the daily rollup, last 90 days retained).
  const insights = isAuthor ? await (async () => {
    const since90 = new Date(Date.now() - 90 * 86400000).toISOString().slice(0, 10);
    const [dailyRes, savesRes] = await Promise.all([
      getPostViewsDaily(post.$id, since90),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      tables.saves.list({ queries: (q: any) => [q.equal("target_type", "post"), q.equal("target_id", post.$id), q.limit(1)] }),
    ]);
    const totalViews = dailyRes.rows.reduce((a, r) => a + (r.count ?? 0), 0);
    const byDay = new Map(dailyRes.rows.map((r) => [r.day, r.count ?? 0]));
    const days7: { label: string; views: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      days7.push({ label: d.toLocaleDateString("en-US", { weekday: "narrow", timeZone: "UTC" }), views: byDay.get(key) ?? 0 });
    }
    return { totalViews, saves: savesRes.total, days7 };
  })() : null;

  const commentRows = [...commentsRes.rows];
  if (sort === "best") commentRows.sort((a, b) => (b.score ?? 0) - (a.score ?? 0) || a.$createdAt.localeCompare(b.$createdAt));
  else if (sort === "new") commentRows.sort((a, b) => b.$createdAt.localeCompare(a.$createdAt));
  else commentRows.sort((a, b) => a.$createdAt.localeCompare(b.$createdAt));

  const commentAuthors = await getUsersByIds(commentRows.map((c) => c.author_id ?? ""));
  const commentVotes = await getVotesFor(viewer?.$id ?? null, "comment", commentRows.map((c) => c.$id));
  const commentSaves = await getSavesFor(viewer?.$id ?? null, "comment", commentRows.map((c) => c.$id));
  const sealedCommentAuthors = await getSealedCommentAuthorsFor(commentRows.filter((c) => c.is_anonymous).map((c) => c.$id)).catch(() => new Map());
  const tree = buildCommentTree(commentRows, commentAuthors, {
    postIsAnonymous: isAnonymousPost,
    sealedOpUserId: sealedOp?.author_id ?? null,
    namedOpUserId: post.author_id ?? null,
    viewerId: viewer?.$id ?? null,
    votes: commentVotes,
    saves: commentSaves,
    sealedCommentAuthors,
  });

  const repoHost = post.repo_url ? (() => { try { return new URL(post.repo_url).hostname.replace(/^www\./, ""); } catch { return "repo"; } })() : "";
  const repoName = post.repo_url ? (() => { try { return new URL(post.repo_url).pathname.replace(/^\//, ""); } catch { return "Repository"; } })() : "";

  const sortLink = (s: string, label: string) => (
    <Link href={`/post/${post.$id}?sort=${s}`} className={`min-h-[44px] inline-flex items-center transition-colors duration-state ${sort === s ? "text-tx-strong font-medium" : "text-tx-meta hover:text-tx-primary"}`}>{label}</Link>
  );

  return (
    <div>
      <ViewTracker postId={post.$id} />
      <div className="flex items-center gap-2 text-[14px] text-tx-meta">
        <Link href="/" className="inline-flex items-center gap-1.5 min-h-[44px] hover:text-tx-primary transition-colors duration-state">
          <Icon name="arrowLeft" size={15} /> Feed
        </Link>
        {community && (
          <>
            <span aria-hidden="true">/</span>
            <Link href={`/c/${community.slug}`} className="font-medium text-tx-primary hover:text-accent transition-colors duration-state min-h-[44px] inline-flex items-center">c/{community.slug}</Link>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5 text-[13px] text-tx-meta mt-2">
        {isAnonymousPost ? (
          <>
            <AliasAvatar aliasName={sealedOp?.alias_name ?? "Anonymous"} colorIndex={aliasColorIndex(sealedOp?.alias_name ?? "Anonymous")} size={24} withName />
            <span className="font-medium text-tx-primary">{sealedOp?.alias_name ?? "Anonymous"}</span>
            {isAuthor && <span>· you</span>}
          </>
        ) : author && (
          <>
            <Avatar username={author.username} url={author.avatar_url} size={28} />
            <Link href={`/u/${author.username}`} className="font-medium text-tx-primary hover:text-accent transition-colors duration-state">@{author.username}</Link>
            {author.is_usted_verified && <VerifiedBadge />}
            <FlairLabel level={author.flair_level} dept={author.flair_dept} />
          </>
        )}
        <span>{ago(post.$createdAt)}</span>
        {post.edited_at && <span>· edited</span>}
        {isAuthor && insights && insights.totalViews > 0 && (
          <span className="inline-flex items-center gap-1.5"><Icon name="eye" size={14} /> {insights.totalViews.toLocaleString("en-US")} views</span>
        )}
        {post.type === "project" ? statusBadge(post) : post.type === "poll" ? <Badge variant="info">poll</Badge> : post.type === "question" ? <Badge variant="info">question</Badge> : <Badge variant="info">gist</Badge>}
        {(post.is_open_to_collab || post.collab_intent === "seeking_teammates") && <Badge variant="collab">open to collab</Badge>}
        {post.collab_intent === "seeking_team" && <Badge variant="info">looking to join</Badge>}
      </div>

      {!isBlankValue(post.title) && (
        <h1 className="text-[28px] leading-[35px] font-semibold tracking-[-0.02em] text-tx-strong mt-3">{post.title}</h1>
      )}

      {post.body && (
        <div className="mt-4 max-w-[680px] text-reading text-[16.5px] leading-[28px] whitespace-pre-wrap"><MentionText text={post.body} /></div>
      )}

      {post.type === "poll" && (post.poll_options?.length ?? 0) > 0 && (
        <div className="mt-4 max-w-[680px]">
          <PollVote postId={post.$id} options={post.poll_options ?? []} initialCounts={pollCounts} initialMine={myPollOption} isLoggedIn={!!viewer} />
        </div>
      )}

      <AttachmentList attachments={attachments} />

      {(post.repo_url || post.live_url || post.link_url) && (
        <Card className="mt-6 px-3.5 py-2.5 flex items-center gap-3 flex-wrap">
          <span className="text-tx-body shrink-0"><Icon name="clip" size={16} /></span>
          <span className="flex-1 min-w-[160px]">
            <span className="block text-tx-strong font-medium text-[15px] leading-[21px] truncate">
              {post.repo_url ? repoName : post.link_url ? "Link" : "Live demo"}
            </span>
            <span className="block font-mono text-[12px] text-tx-meta">
              {repoHost}{post.live_url ? " · live demo available" : ""}
            </span>
          </span>
          {(post.tech_stack ?? []).slice(0, 3).map((t) => <Tag key={t}>{t}</Tag>)}
          {post.repo_url && (
            <a href={post.repo_url} target="_blank" rel="noreferrer" className="shrink-0">
              <Badge variant="collab" className="!px-3 !py-1.5">View repo ↗</Badge>
            </a>
          )}
          {post.live_url && (
            <a href={post.live_url} target="_blank" rel="noreferrer" className="shrink-0 text-[13px] text-accent min-h-[44px] inline-flex items-center px-2">Live demo ↗</a>
          )}
          {post.link_url && !post.repo_url && (
            <a href={post.link_url} target="_blank" rel="noreferrer" className="shrink-0">
              <Badge variant="info" className="!px-3 !py-1.5">Open link ↗</Badge>
            </a>
          )}
        </Card>
      )}

      <div className="flex items-center gap-3 mt-6 py-3 border-y border-line flex-wrap">
        {post.type !== "poll" && <VotePill targetType="post" targetId={post.$id} score={post.upvotes ?? 0} vote={votes.get(post.$id) ?? null} layout="horizontal" />}
        <a href="#comments" className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-btn text-[13px] text-tx-meta hover:text-tx-primary hover:bg-raised transition-colors duration-state">
          <Icon name="comment" size={15} /> {post.comment_count ?? 0} comments
        </a>
        <ShareButton href={`/post/${post.$id}`} />
        <span className="ml-auto">
          <RowMenu
            targetType="post"
            targetId={post.$id}
            targetHref={`/post/${post.$id}`}
            isAuthor={isAuthor}
            isLoggedIn={!!viewer}
            initialSaved={saves.get(post.$id) ?? false}
            canEdit={isAuthor}
            isAdminViewer={viewer?.role === "admin" || !!viewer?.is_founder}
            canModerate={viewerCanModeratePost}
            canPin={viewerCanModeratePost}
            initialPinned={!!post.is_pinned}
          />
        </span>
      </div>

      {/* Tasks only belong to projects or posts explicitly asking for collab. */}
      {(post.type === "project" || (!!post.collab_intent && post.collab_intent !== "none")) && (tasksRes.rows.length > 0 || isAuthor) && (
        <div id="tasks" className="mt-5 scroll-mt-24">
          <CollabTasks
            postId={post.$id}
            initialTasks={tasksRes.rows}
            isAuthor={isAuthor}
            isLoggedIn={!!viewer}
            viewerId={viewer?.$id ?? null}
          />
        </div>
      )}

      <div className="flex items-center justify-between mt-6 flex-wrap gap-2">
        <h2 className="text-[15px] font-medium text-tx-primary">{post.comment_count ?? 0} comments</h2>
        <div className="flex items-center gap-3 text-[13px]" aria-label="Sort comments">
          {sortLink("best", "Best")}
          <span aria-hidden="true" className="text-tx-meta">·</span>
          {sortLink("new", "New")}
          <span aria-hidden="true" className="text-tx-meta">·</span>
          {sortLink("old", "Old")}
        </div>
      </div>

      <CommentThread tree={tree} total={commentRows.filter((c) => !c.is_removed).length} targetId={post.$id} targetType="post" isLoggedIn={!!viewer} showForm={false} hideHeader viewerIsAdmin={viewerCanModeratePost} username={viewer?.username ?? ""} viewerIsOp={viewerIsOp} viewerAlias={viewerAlias} />

      {/* Composer at the bottom: post → actions → comments → add comment. */}
      <div className="mt-5">
        <CommentForm targetId={post.$id} targetType="post" isLoggedIn={!!viewer} username={viewer?.username ?? ""} viewerIsOp={viewerIsOp} viewerAlias={viewerAlias} />
      </div>

      <RailSlot>
        {(!isBlankValue(post.looking_for) || post.is_open_to_collab || post.collab_intent !== "none") && (
          <Card className="p-4">
            <h2 className="font-semibold text-tx-strong text-[14px] mb-2.5">Looking for</h2>
            <p className="text-[14px] leading-[21px] text-tx-body mb-3.5">
              {!isBlankValue(post.looking_for) ? post.looking_for : "Collaborators for this project."}
            </p>
            {isAuthor ? (
              <Link href={`/submit?edit=${post.$id}`} className="w-full inline-flex items-center justify-center border border-line-input text-tx-primary font-medium text-[14px] px-4 py-2.5 rounded-btn min-h-[44px] hover:border-line-emphasis transition-colors duration-state">
                Edit post
              </Link>
            ) : (
              <CollabHelpButton postId={post.$id} isLoggedIn={!!viewer} />
            )}
          </Card>
        )}
        {isAuthor && insights && (
          <Card className="p-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold text-tx-strong text-[14px]">Post insights</h2>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-tx-meta"><Icon name="lock" size={12} /> Only you</span>
            </div>
            {insights.totalViews === 0 ? (
              <p className="text-[13px] text-tx-meta mt-2.5">No views yet. Share your post to get the first ones.</p>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2 mt-3">
                  {[
                    { label: "views", value: insights.totalViews },
                    { label: "upvotes", value: post.upvotes ?? 0 },
                    { label: "comments", value: post.comment_count ?? 0 },
                    { label: "saves", value: insights.saves },
                  ].map((s) => (
                    <div key={s.label} className="border border-line rounded-[10px] bg-inset px-3 py-2.5">
                      <p className="font-mono text-[20px] leading-[24px] font-medium text-tx-strong">{s.value.toLocaleString("en-US")}</p>
                      <p className="text-[12px] text-tx-meta">{s.label}</p>
                    </div>
                  ))}
                </div>
                <p className="text-[12.5px] text-tx-meta mt-4 mb-2">Views, last 7 days</p>
                <div className="flex items-end gap-1.5 h-20" role="img" aria-label={`Views in the last 7 days totaling ${insights.totalViews}`}>
                  {insights.days7.map((d, i) => {
                    const max = Math.max(1, ...insights.days7.map((x) => x.views));
                    const isMax = d.views === max && d.views > 0;
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1.5 min-w-0 h-full justify-end">
                        <div className="w-full rounded-t-[3px]" style={{ height: `${Math.max(10, (d.views / max) * 100)}%`, background: isMax ? "var(--accent)" : "var(--segment-active)" }} />
                        <span className="font-mono text-[10px] text-tx-meta">{d.label}</span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </Card>
        )}
        {author && (
          <Card className="p-4">
            <h2 className="font-semibold text-tx-strong text-[14px] mb-3">About @{author.username}</h2>
            <Link href={`/u/${author.username}`} className="flex items-center gap-2.5 group">
              <Avatar username={author.username} url={author.avatar_url} size={36} />
              <span>
                <span className="block text-tx-primary font-medium text-[14px] group-hover:text-accent transition-colors duration-state">{author.username}</span>
                <span className="block text-[13px] text-tx-meta line-clamp-2">{author.bio ? <MentionText text={author.bio} /> : "Student developer"}</span>
              </span>
            </Link>
            <p className="text-[14px] leading-[21px] text-tx-body mt-3">
              {shippedRes.total} {shippedRes.total === 1 ? "project" : "projects"} shipped.
              {author.skills?.length ? ` Mostly ${(author.skills ?? []).slice(0, 2).join(", ")}.` : ""}
            </p>
          </Card>
        )}
      </RailSlot>
    </div>
  );
}
