import Link from "next/link";
import type { Posts, Secrets, Users, Communities, Attachments } from "@/server/generated/appwrite/types";
import { timeAgo } from "@/lib/format";
import { Avatar, avatarColor } from "./Avatar";
import { VotePill } from "./VotePill";
import { ReportInline } from "./ReportInline";
import { ShareButton } from "./ShareButton";
import { Badge, Tag } from "./ui";
import { Icon } from "./icons";
import { AttachmentThumb, fileUrl } from "./AttachmentList";
import { Ted } from "./Ted";

export function statusBadge(post: Posts) {
  if (post.status === "shipped") return (
    <Badge variant="shipped">
      <span className="ted-badge inline-flex items-center gap-1">
        <Ted state="shipped" size={16} /> shipped
      </span>
    </Badge>
  );
  if (post.status === "in_progress") return <Badge variant="info">in progress</Badge>;
  if (post.status === "abandoned") return <Badge variant="error">abandoned</Badge>;
  return null;
}

function Actions({ href, count, replyLabel = "comments", children }: { href: string; count: number; replyLabel?: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-5 mt-3 text-[13px] text-tx-meta flex-wrap">
      <Link href={href} className="inline-flex items-center gap-1.5 min-h-[44px] hover:text-tx-primary transition-colors duration-state">
        <Icon name="comment" size={15} /> {count} {replyLabel}
      </Link>
      {children}
      <ShareButton />
    </div>
  );
}

interface PostRowProps {
  post: Posts;
  author: Users | null;
  community: Communities | null;
  vote: number | null;
  attachments?: Attachments[];
}

export function PostRow({ post, author, community, vote, attachments = [] }: PostRowProps) {
  return (
    <article className="flex gap-3.5 px-3.5 sm:px-[18px] py-[18px] pb-3.5 border-b border-line last:border-0 hover:bg-row-hover transition-colors duration-state">
      <VotePill targetType="post" targetId={post.$id} score={post.upvotes ?? 0} vote={vote} layout="vertical" />
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-[13px] text-tx-meta">
          {post.type === "project" ? statusBadge(post) : <Badge variant="info">discussion</Badge>}
          {community && (
            <Link href={`/c/${community.slug}`} className="font-medium text-tx-primary hover:text-accent transition-colors duration-state">c/{community.slug}</Link>
          )}
          {author && (
            <span className="inline-flex items-center gap-1.5">
              <Avatar username={author.username} url={author.avatar_url} size={18} />
              <Link href={`/u/${author.username}`} className="hover:text-accent transition-colors duration-state">@{author.username}</Link>
              <span aria-hidden="true">·</span> {timeAgo(post.$createdAt)}
            </span>
          )}
          {!author && <span>{timeAgo(post.$createdAt)}</span>}
        </div>
        <Link href={`/post/${post.$id}`} className="block mt-1.5 text-post-title text-tx-strong hover:text-accent transition-colors duration-state line-clamp-2">
          {post.title}
        </Link>
        {post.body && <p className="text-[14.5px] leading-[22px] text-tx-body line-clamp-2 mt-1">{post.body}</p>}
        {(post.tech_stack?.length || (post.is_open_to_collab || post.collab_intent === "seeking_teammates")) ? (
          <div className="flex items-center gap-1.5 mt-2.5 flex-wrap">
            {(post.tech_stack ?? []).map((t) => <Tag key={t}>{t}</Tag>)}
            {(post.is_open_to_collab || post.collab_intent === "seeking_teammates") && <Badge variant="collab">open to collab</Badge>}
            {post.collab_intent === "seeking_team" && <Badge variant="info">looking to join</Badge>}
          </div>
        ) : null}
        {post.looking_for && post.collab_intent !== "none" && (
          <p className="text-[13px] text-tx-body mt-2">
            <span className="font-mono text-[12px] text-tx-meta">Looking for </span>{post.looking_for}
          </p>
        )}
        <div className="flex items-center flex-wrap">
          <Actions href={`/post/${post.$id}#comments`} count={post.comment_count ?? 0}>
            {attachments.length > 0 && (
              <span className="inline-flex items-center gap-1.5 min-h-[44px]">
                <Icon name="clip" size={15} /> {attachments.length} {attachments.length === 1 ? "attachment" : "attachments"}
              </span>
            )}
            {post.repo_url && (
              <a href={post.repo_url} target="_blank" rel="noreferrer" className="inline-flex items-center min-h-[44px] hover:text-accent transition-colors duration-state">Repo ↗</a>
            )}
            <ReportInline targetId={post.$id} targetType="post" />
          </Actions>
        </div>
      </div>
      <Link href={`/post/${post.$id}`} aria-label={`Open ${post.title}`} className="shrink-0 self-start mt-1">
        <AttachmentThumb attachments={attachments} />
      </Link>
    </article>
  );
}

export function ProjectRow({ post, author, community, vote, attachments = [] }: PostRowProps) {
  const tileColor = avatarColor("c/" + (community?.slug ?? post.title));
  return (
    <article className="flex gap-3.5 px-3.5 sm:px-[18px] py-[18px] pb-3.5 border-b border-line last:border-0 hover:bg-row-hover transition-colors duration-state">
      <VotePill targetType="post" targetId={post.$id} score={post.upvotes ?? 0} vote={vote} layout="vertical" />
      <div aria-hidden="true" className="w-12 h-12 rounded-[10px] hidden sm:grid place-items-center font-semibold text-[18px] text-[#0e0e10] shrink-0 self-start mt-0.5" style={{ background: tileColor }}>
        {(post.title.trim()[0] || "P").toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-[13px] text-tx-meta">
          {statusBadge(post)}
          {author && <Link href={`/u/${author.username}`} className="hover:text-accent transition-colors duration-state">@{author.username}</Link>}
          {community && (
            <>
              <span aria-hidden="true">·</span>
              <Link href={`/c/${community.slug}`} className="hover:text-accent transition-colors duration-state">c/{community.slug}</Link>
            </>
          )}
          <span aria-hidden="true">·</span> {timeAgo(post.$createdAt)}
        </div>
        <Link href={`/post/${post.$id}`} className="block mt-1 text-post-title text-tx-strong hover:text-accent transition-colors duration-state line-clamp-2">
          {post.title}
        </Link>
        {post.body && <p className="text-[14.5px] leading-[22px] text-tx-body line-clamp-2 mt-1">{post.body}</p>}
        {(post.tech_stack?.length || post.is_open_to_collab || post.collab_intent !== "none") ? (
          <div className="flex items-center gap-1.5 mt-2.5 flex-wrap">
            {(post.tech_stack ?? []).map((t) => <Tag key={t}>{t}</Tag>)}
            {(post.is_open_to_collab || post.collab_intent === "seeking_teammates") && <Badge variant="collab">open to collab</Badge>}
            {post.collab_intent === "seeking_team" && <Badge variant="info">looking to join</Badge>}
          </div>
        ) : null}
        {post.looking_for && (
          <p className="text-[13px] text-tx-body mt-2">
            <span className="font-mono text-[12px] text-tx-meta">Looking for </span>{post.looking_for}
          </p>
        )}
        <div className="flex items-center gap-5 mt-3 text-[13px] text-tx-meta flex-wrap">
          <Link href={`/post/${post.$id}#comments`} className="inline-flex items-center gap-1.5 min-h-[44px] hover:text-tx-primary transition-colors duration-state">
            <Icon name="comment" size={15} /> {post.comment_count ?? 0} comments
          </Link>
          {post.repo_url && <a href={post.repo_url} target="_blank" rel="noreferrer" className="inline-flex items-center min-h-[44px] hover:text-accent transition-colors duration-state">Repo ↗</a>}
          {post.live_url && <a href={post.live_url} target="_blank" rel="noreferrer" className="inline-flex items-center min-h-[44px] hover:text-accent transition-colors duration-state">Live ↗</a>}
          <ShareButton />
          <ReportInline targetId={post.$id} targetType="post" />
        </div>
      </div>
      <Link href={`/post/${post.$id}`} aria-label={`Open ${post.title}`} className="shrink-0 self-start mt-1">
        <AttachmentThumb attachments={attachments} />
      </Link>
    </article>
  );
}

export function SecretRow({
  secret,
  vote,
  attachments = [],
  showRepliesLink = true,
}: {
  secret: Secrets;
  vote: number | null;
  attachments?: Attachments[];
  showRepliesLink?: boolean;
}) {
  const image = attachments.find((a) => a.kind === "image");
  return (
    <article className="flex gap-3.5 px-3.5 sm:px-[18px] py-[18px] pb-3.5 border-b border-line last:border-0 hover:bg-row-hover transition-colors duration-state">
      <VotePill targetType="secret" targetId={secret.$id} score={secret.upvotes ?? 0} vote={vote} layout="vertical" />
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-[13px] text-tx-meta">
          <Badge variant="secret">secret</Badge>
          <span>anonymous · {timeAgo(secret.$createdAt)}</span>
        </div>
        <p className="text-[16px] leading-[25px] text-tx-primary whitespace-pre-wrap mt-2">{secret.body}</p>
        {image && (
          <div className="mt-3 max-w-[420px]">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-[10px] border border-line-input bg-raised">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={fileUrl(image)} alt="Secret attachment" loading="lazy" decoding="async" className="w-full h-full object-cover" />
            </div>
            <p className="text-[12.5px] text-tx-meta mt-1.5">image attached</p>
          </div>
        )}
        <div className="flex items-center gap-5 mt-3 text-[13px] text-tx-meta flex-wrap">
          {showRepliesLink && (
            <Link href={`/secrets/${secret.$id}`} className="inline-flex items-center gap-1.5 min-h-[44px] hover:text-tx-primary transition-colors duration-state">
              <Icon name="comment" size={15} /> {secret.comment_count ?? 0} replies
            </Link>
          )}
          <ShareButton />
          <ReportInline targetId={secret.$id} targetType="secret" />
        </div>
      </div>
    </article>
  );
}

// Backwards-compatible names used during migration
export { PostRow as PostCard };
export { SecretRow as SecretCard };
