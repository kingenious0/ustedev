/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { tables } from "@/server/appwrite";
import { getPost, getComment, getCommunityById, getUsersByIds, getVotesFor, getSavesFor, findMembership } from "@/server/repos";
import { buildCommentTree } from "@/server/comments";
import { getSealedPostAuthor, getSealedCommentAuthorsFor } from "@/server/sealed";
import { CommentItem, CommentThread } from "@/components/Comments";
import { CommentReplyBox } from "@/components/CommentReplyBox";
import { Card } from "@/components/ui";
import { JoinButton } from "@/components/ToggleButtons";
import { RailSlot } from "@/components/RailSlot";
import { Icon } from "@/components/icons";
import { timeAgo } from "@/lib/format";
import type { Comments } from "@/server/generated/appwrite/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string; commentId: string }> }) {
  const { id: postId, commentId } = await params;
  const [post, comment] = await Promise.all([getPost(postId).catch(() => null), getComment(commentId).catch(() => null)]);
  if (!post || !comment) return { title: "Comment" };
  // Metadata never carries an author identity — anonymous or not.
  const description = comment.is_removed ? "This comment was deleted." : comment.body.length > 150 ? comment.body.slice(0, 150) + "…" : comment.body;
  const postLabel = post.title?.trim() ? `'${post.title}'` : "a post";
  return {
    title: `Comment on ${postLabel}`,
    description,
  };
}

const REPLIES_PER_PAGE = 10;

export default async function CommentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; commentId: string }>;
  searchParams: Promise<{ ancestors?: string; reply?: string; roff?: string }>;
}) {
  const [{ id: postId, commentId }, sp] = await Promise.all([params, searchParams]);
  const viewer = await getCurrentUser();
  const post = await getPost(postId);
  if (!post || post.is_removed) notFound();
  const comment = await getComment(commentId);
  if (!comment || comment.target_id !== postId || comment.target_type !== "post") notFound();

  // Ancestors: walk parent chain (nearest first), cap walk at 60.
  const ancestors: Comments[] = [];
  let cursor = comment.parent_id ?? "";
  while (cursor && ancestors.length < 60) {
    const parent = await getComment(cursor);
    if (!parent || parent.target_id !== postId) break;
    ancestors.push(parent);
    cursor = parent.parent_id ?? "";
  }
  const shownAncestors = sp.ancestors === "1" ? ancestors.slice(0, 5) : [];
  const hasMoreAncestors = ancestors.length > 5;
  const topShownAncestor = shownAncestors[shownAncestors.length - 1];

  // Descendants: BFS by parent_id levels (only this subtree, not the whole thread).
  const descendants: Comments[] = [];
  let frontier = [commentId];
  while (frontier.length > 0 && descendants.length < 500) {
        const res = await tables.comments.list({
      queries: (q: any) => [q.equal("target_type", "post"), q.equal("target_id", postId), q.equal("parent_id", frontier), q.orderAsc("$createdAt"), q.limit(200)],
    });
    if (res.rows.length === 0) break;
    descendants.push(...(res.rows as Comments[]));
    frontier = res.rows.map((r) => r.$id);
  }

  const directReplies = descendants
    .filter((c) => c.parent_id === commentId)
    .sort((a, b) => a.$createdAt.localeCompare(b.$createdAt));
  const roff = Math.max(0, parseInt(sp.roff ?? "0", 10) || 0);
  const pageReplies = directReplies.slice(roff, roff + REPLIES_PER_PAGE);
  const replyRootIds = new Set(pageReplies.map((r) => r.$id));
  const subtreeRows = descendants.filter((c) => {
    let cur: string | undefined = c.parent_id ?? undefined;
    const seen = new Set<string>();
    while (cur && !seen.has(cur)) {
      if (replyRootIds.has(cur)) return true;
      seen.add(cur);
      cur = descendants.find((d) => d.$id === cur)?.parent_id ?? undefined;
    }
    return false;
  });

  const shownCommentRows = [...shownAncestors, comment, ...pageReplies, ...subtreeRows];
  const [community, authors, votesMap, savesMap] = await Promise.all([
    post.community_id ? getCommunityById(post.community_id) : Promise.resolve(null),
    getUsersByIds([...new Set([...shownCommentRows.map((c) => c.author_id ?? ""), post.author_id ?? ""])]),
    getVotesFor(viewer?.$id ?? null, "comment", shownCommentRows.map((c) => c.$id)),
    getSavesFor(viewer?.$id ?? null, "comment", shownCommentRows.map((c) => c.$id)),
  ]);
  const membership = viewer && community ? await findMembership(viewer.$id, community.$id) : null;

  const postIsAnonymous = !!post.is_anonymous && post.type !== "project";
  const sealedOp = postIsAnonymous ? await getSealedPostAuthor(post.$id).catch(() => null) : null;
  const viewerIsOp = !!viewer && !!sealedOp && sealedOp.author_id === viewer.$id;
  const { findThreadAlias } = await import("@/server/aliases");
  const viewerAlias = viewer ? ((await findThreadAlias(post.$id, viewer.$id).catch(() => null)) ?? "") : "";
  const sealedCommentAuthors = await getSealedCommentAuthorsFor(shownCommentRows.filter((c) => c.is_anonymous).map((c) => c.$id)).catch(() => new Map());
  const treeOpts = {
    postIsAnonymous,
    sealedOpUserId: sealedOp?.author_id ?? null,
    namedOpUserId: post.author_id ?? null,
    viewerId: viewer?.$id ?? null,
    votes: votesMap,
    saves: savesMap,
    includeDeleted: true,
    sealedCommentAuthors,
  };
  const ancestorTree = buildCommentTree(shownAncestors, authors, treeOpts);
  const linkedTree = buildCommentTree([comment], authors, treeOpts);
  const linkedNode = linkedTree[0];
  const repliesTree = buildCommentTree([...pageReplies, ...subtreeRows], authors, treeOpts);
  const linkedAuthor = comment.author_id ? authors.get(comment.author_id) : undefined;

  const pageLink = (extra: Record<string, string>) => {
    const params = new URLSearchParams({
      ...(sp.ancestors === "1" ? { ancestors: "1" } : {}),
      ...(sp.reply === "1" ? { reply: "1" } : {}),
      ...extra,
    });
    const qs = params.toString();
    return `/post/${postId}/comment/${commentId}${qs ? `?${qs}` : ""}`;
  };

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-[14px] text-tx-meta flex-wrap">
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

      {/* Post context card */}
      <Card className="p-4 mt-2 flex items-start gap-4 flex-wrap">
        <div className="flex-1 min-w-[220px]">
          <div className="flex items-center gap-2 text-[13px] text-tx-meta flex-wrap">
            {community && (
              <>
                <span aria-hidden="true" className="w-5 h-5 rounded-[5px] inline-block shrink-0" style={{ background: community.color || "#7cb4ff" }} />
                <Link href={`/c/${community.slug}`} className="font-medium text-tx-primary hover:text-accent transition-colors duration-state">c/{community.slug}</Link>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>{postIsAnonymous ? "Anonymous" : `@${authors.get(post.author_id ?? "")?.username ?? linkedAuthor?.username ?? "someone"}`}</span>
            <span aria-hidden="true">·</span>
            <span>{timeAgo(post.$createdAt)}</span>
          </div>
          <Link href={`/post/${post.$id}`} className="block mt-1.5 text-post-title text-tx-strong hover:text-accent transition-colors duration-state line-clamp-2">
            {post.title}
          </Link>
          <p className="font-mono text-[12px] text-tx-meta mt-2">
            {post.upvotes ?? 0} upvotes · {post.comment_count ?? 0} comments
          </p>
        </div>
        <Link
          href={`/post/${post.$id}`}
          className="shrink-0 inline-flex items-center gap-1.5 border border-line-input text-tx-primary text-[13.5px] font-medium px-3.5 rounded-btn min-h-[40px] hover:border-line-emphasis transition-colors duration-state"
        >
          View full post <Icon name="arrowLeft" size={14} className="rotate-180" />
        </Link>
      </Card>

      {/* Notice */}
      <div className="flex items-center justify-between gap-3 mt-5 flex-wrap">
        <p className="text-[13.5px] text-tx-meta">You&apos;re viewing one comment and its replies.</p>
        <Link href={`/post/${post.$id}#comments`} className="text-[13.5px] text-accent font-medium min-h-[44px] inline-flex items-center hover:brightness-110 transition duration-state">
          See all {post.comment_count ?? 0} comments
        </Link>
      </div>

      {/* Ancestors */}
      {comment.parent_id && sp.ancestors !== "1" && (
        <div className="mt-1">
          <Link href={pageLink({ ancestors: "1" })} className="inline-flex items-center gap-1.5 text-[13.5px] text-tx-meta hover:text-tx-primary transition-colors duration-state min-h-[44px]">
            <Icon name="chevronUp" size={15} /> Show parent comments
          </Link>
        </div>
      )}
      {sp.ancestors === "1" && shownAncestors.length > 0 && (
        <div className="mt-1">
          {hasMoreAncestors && topShownAncestor && (
            <Link href={`/post/${postId}/comment/${topShownAncestor.$id}`} className="inline-flex items-center gap-1.5 text-[13.5px] text-accent min-h-[44px] hover:brightness-110 transition duration-state">
              <Icon name="chevronUp" size={15} /> Continue thread
            </Link>
          )}
          <CommentThread tree={ancestorTree} total={0} targetId={postId} targetType="post" isLoggedIn={!!viewer} showForm={false} hideHeader viewerIsAdmin={viewer?.role === "admin"} username={viewer?.username ?? ""} viewerIsOp={viewerIsOp} viewerAlias={viewerAlias} />
        </div>
      )}

      {/* Linked comment */}
      {linkedNode && (
        <div className="mt-2 bg-row-hover border border-line rounded-card px-3.5">
          <CommentItem node={linkedNode} targetId={postId} targetType="post" isSecret={false} isLoggedIn={!!viewer} depth={0} fullActions username={viewer?.username ?? ""} viewerIsOp={viewerIsOp} viewerAlias={viewerAlias} />
        </div>
      )}

      {/* Reply composer */}
      {!comment.is_removed && (
        <div className="mt-4">
          <CommentReplyBox
            postId={postId}
            commentId={commentId}
            authorUsername={linkedNode?.authorUsername ?? null}
            initialOpen={sp.reply === "1"}
            isLoggedIn={!!viewer}
            username={viewer?.username ?? ""}
            viewerIsOp={viewerIsOp}
            viewerAlias={viewerAlias}
          />
        </div>
      )}

      {/* Replies */}
      <div className="mt-5">
        <CommentThread tree={repliesTree} total={directReplies.length} targetId={postId} targetType="post" isLoggedIn={!!viewer} showForm={false} hideHeader fullActions viewerIsAdmin={viewer?.role === "admin"} username={viewer?.username ?? ""} viewerIsOp={viewerIsOp} viewerAlias={viewerAlias} />
        {directReplies.length > roff + REPLIES_PER_PAGE && (
          <div className="py-4">
            <Link href={pageLink({ roff: String(roff + REPLIES_PER_PAGE) })} className="inline-flex items-center min-h-[44px] px-3 text-accent text-[14px] font-medium hover:brightness-110">
              Load more replies
            </Link>
          </div>
        )}
      </div>

      <RailSlot>
        {community && (
          <Card className="p-4">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="w-8 h-8 rounded-[9px] grid place-items-center font-semibold text-[14px] text-[#0e0e10] shrink-0" style={{ background: community.color || "#7cb4ff" }}>
                {(community.slug[0] || "C").toUpperCase()}
              </span>
              <div className="flex-1 min-w-0">
                <Link href={`/c/${community.slug}`} className="block font-semibold text-tx-strong text-[15px] hover:text-accent transition-colors duration-state truncate">c/{community.slug}</Link>
                <p className="font-mono text-[11px] text-tx-meta">{community.member_count ?? 0} members</p>
              </div>
            </div>
            {community.description && <p className="text-[13.5px] leading-[20px] text-tx-body mt-3">{community.description}</p>}
            <div className="mt-3.5">
              {viewer ? (
                <JoinButton communityId={community.$id} initialJoined={!!membership} />
              ) : (
                <Link href="/login" className="w-full inline-flex items-center justify-center bg-accent text-on-accent font-semibold text-[14px] px-4 py-2.5 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state">Join community</Link>
              )}
            </div>
          </Card>
        )}
        <Card className="p-4">
          <h2 className="font-semibold text-tx-strong text-[14px] mb-2">Back to the post</h2>
          <p className="text-[13.5px] leading-[20px] text-tx-body mb-3.5">Read the full post and every reply.</p>
          <Link href={`/post/${post.$id}`} className="w-full inline-flex items-center justify-center border border-line-input text-tx-primary text-[13.5px] font-medium px-4 py-2.5 rounded-btn min-h-[44px] hover:border-line-emphasis transition-colors duration-state">
            View full post
          </Link>
        </Card>
      </RailSlot>
    </div>
  );
}
