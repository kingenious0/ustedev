import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { getPost, getCommunityById, getUsersByIds, listComments, getVotesFor } from "@/server/repos";
import { timeAgo } from "@/lib/format";
import { Avatar } from "@/components/Avatar";
import { VoteControl } from "@/components/VoteControl";
import { ReportInline } from "@/components/ReportInline";
import { ShareButton } from "@/components/ShareButton";
import { CommentThread } from "@/components/CommentThread";

export const dynamic = "force-dynamic";

export default async function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getCurrentUser();
  const post = await getPost(id);
  if (!post || post.is_removed) notFound();

  const [authorMap, community, commentsRes, votes] = await Promise.all([
    getUsersByIds([post.author_id]),
    post.community_id ? getCommunityById(post.community_id) : Promise.resolve(null),
    listComments("post", post.$id),
    getVotesFor(viewer?.$id ?? null, "post", [post.$id]),
  ]);
  const author = authorMap.get(post.author_id) ?? null;
  const commentAuthors = await getUsersByIds(commentsRes.rows.map((c) => c.author_id ?? ""));
  const typeLabel = post.type === "project" ? "PROJECT" : "DISCUSSION";

  return (
    <div>
      <Link href="/" className="font-label text-label-md text-text-meta hover:text-accent transition-colors duration-state-change ease-state-change">← back to feed</Link>
      <div className="mt-lg pb-lg border-b border-border-hairline">
        <div className="flex items-center gap-xs flex-wrap font-label text-label-sm text-text-meta">
          <span className={post.status === "shipped" ? "text-accent" : undefined}>{typeLabel}</span>
          <span className="text-text-faint">·</span>
          <span>{timeAgo(post.$createdAt)}</span>
          {community && (
            <>
              <span className="text-text-faint">·</span>
              <Link href={`/c/${community.slug}`} className="hover:text-accent transition-colors duration-state-change ease-state-change">c/{community.slug}</Link>
            </>
          )}
          {author && (
            <>
              <span className="text-text-faint">·</span>
              <Link href={`/u/${author.username}`} className="hover:text-accent transition-colors duration-state-change ease-state-change">@{author.username}</Link>
            </>
          )}
        </div>
        <div className="flex items-start gap-md mt-md">
          {author && (
            <Link href={`/u/${author.username}`} className="shrink-0 mt-[2px]">
              <Avatar username={author.username} url={author.avatar_url} size={32} />
            </Link>
          )}
          <h1 className="font-headline text-headline-lg text-text-primary">{post.title}</h1>
        </div>
        {post.body && <p className="font-body text-body-md text-text-primary whitespace-pre-wrap mt-md">{post.body}</p>}
        {post.tech_stack && post.tech_stack.length > 0 && (
          <div className="font-label text-label-md text-text-meta mt-md">{post.tech_stack.join(" · ")}</div>
        )}
        {post.looking_for && (
          <p className="mt-sm text-[13px] text-text-body">
            <span className="text-text-meta font-label text-label-md">Looking for </span>{post.looking_for}
          </p>
        )}
        {(post.repo_url || post.live_url) && (
          <div className="flex items-center gap-lg mt-md">
            {post.repo_url && <a href={post.repo_url} target="_blank" rel="noreferrer" className="font-label text-label-md text-text-meta hover:text-accent transition-colors duration-state-change ease-state-change">Repo ↗</a>}
            {post.live_url && <a href={post.live_url} target="_blank" rel="noreferrer" className="font-label text-label-md text-text-meta hover:text-accent transition-colors duration-state-change ease-state-change">Live ↗</a>}
          </div>
        )}
        <div className="flex items-center gap-lg mt-lg flex-wrap">
          <VoteControl targetType="post" targetId={post.$id} score={post.upvotes ?? 0} vote={votes.get(post.$id) ?? null} layout="row" allowDownvote />
          <span className="font-label text-label-md text-text-faint">{post.comment_count ?? 0} comments</span>
          <ShareButton />
          <ReportInline targetId={post.$id} targetType="post" />
        </div>
      </div>
      <CommentThread comments={commentsRes.rows} authors={commentAuthors} targetId={post.$id} targetType="post" viewer={viewer} />
    </div>
  );
}
