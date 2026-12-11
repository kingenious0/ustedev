import Link from "next/link";
import type { Posts, Secrets, Users, Communities } from "@/server/generated/appwrite/types";
import { timeAgo, statusLabel } from "@/lib/format";
import { Avatar } from "./Avatar";
import { VoteControl } from "./VoteControl";
import { ReportInline } from "./ReportInline";
import { ShareButton } from "./ShareButton";

interface PostCardProps {
  post: Posts;
  author: Users | null;
  community: Communities | null;
  vote: number | null;
  showStatus?: boolean;
  upvoteOnly?: boolean;
}

export function PostCard({ post, author, community, vote, showStatus = false, upvoteOnly = false }: PostCardProps) {
  const typeLabel = post.type === "project" ? "PROJECT" : "DISCUSSION";
  const status = showStatus ? statusLabel(post.status) : "";
  return (
    <article className="flex border-b border-border-subtle">
      <div className="w-[44px] shrink-0 border-r border-border-subtle flex justify-center pt-1">
        <VoteControl targetType="post" targetId={post.$id} score={post.upvotes ?? 0} vote={vote} layout="column" allowDownvote={!upvoteOnly} />
      </div>
      <div className="flex-1 min-w-0 px-md py-md">
        <div className="flex items-center gap-xs flex-wrap font-label text-label-sm text-text-meta">
          {status && <span className="text-accent">{status}</span>}
          {status && <span className="text-text-faint">·</span>}
          <span>{showStatus ? typeLabel : typeLabel}</span>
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
        <div className="flex items-start gap-sm mt-1">
          {author && (
            <Link href={`/u/${author.username}`} className="mt-[2px] shrink-0">
              <Avatar username={author.username} url={author.avatar_url} size={24} />
            </Link>
          )}
          <div className="min-w-0">
            <Link href={`/post/${post.$id}`} className="block text-text-primary text-[15px] leading-[21px] font-medium hover:text-accent transition-colors duration-state-change ease-state-change">
              {post.title}
            </Link>
            {post.body && <p className="text-body text-[13px] leading-[20px] line-clamp-2 mt-1">{post.body}</p>}
          </div>
        </div>
        {post.tech_stack && post.tech_stack.length > 0 && (
          <div className="font-label text-label-md text-text-meta mt-sm">{post.tech_stack.join(" · ")}</div>
        )}
        {post.looking_for && (
          <div className="mt-xs text-[13px] text-text-body">
            <span className="text-text-meta font-label text-label-md">Looking for </span>
            <span>{post.looking_for}</span>
          </div>
        )}
        <div className="flex items-center gap-lg mt-sm flex-wrap">
          <Link href={`/post/${post.$id}#comments`} className="font-label text-label-md text-text-faint hover:text-accent transition-colors duration-state-change ease-state-change">
            {post.comment_count ?? 0} comments
          </Link>
          {post.repo_url && (
            <a href={post.repo_url} target="_blank" rel="noreferrer" className="font-label text-label-md text-text-faint hover:text-accent transition-colors duration-state-change ease-state-change">Repo ↗</a>
          )}
          {post.live_url && (
            <a href={post.live_url} target="_blank" rel="noreferrer" className="font-label text-label-md text-text-faint hover:text-accent transition-colors duration-state-change ease-state-change">Live ↗</a>
          )}
          <ShareButton />
          <ReportInline targetId={post.$id} targetType="post" />
        </div>
      </div>
    </article>
  );
}

interface SecretCardProps {
  secret: Secrets;
  vote: number | null;
  showCommentsLink?: boolean;
}

export function SecretCard({ secret, vote, showCommentsLink = true }: SecretCardProps) {
  return (
    <article className="border-b border-border-subtle px-md py-md">
      <div className="font-label text-label-sm text-text-meta">{timeAgo(secret.$createdAt)}</div>
      <p className="text-text-primary text-[14px] leading-[21px] whitespace-pre-wrap mt-1">{secret.body}</p>
      <div className="flex items-center gap-lg mt-sm">
        <VoteControl targetType="secret" targetId={secret.$id} score={secret.upvotes ?? 0} vote={vote} layout="row" allowDownvote />
        {showCommentsLink && (
          <Link href={`/secrets/${secret.$id}`} className="font-label text-label-md text-text-faint hover:text-accent transition-colors duration-state-change ease-state-change">
            {secret.comment_count ?? 0} comments
          </Link>
        )}
        <ReportInline targetId={secret.$id} targetType="secret" />
      </div>
    </article>
  );
}
