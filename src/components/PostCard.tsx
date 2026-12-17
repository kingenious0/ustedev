import Link from "next/link";
import type { Posts, Secrets, Users, Communities, Attachments } from "@/server/generated/appwrite/types";
import { timeAgo, isBlankValue } from "@/lib/format";
import { VotePill } from "./VotePill";
import { ShareButton } from "./ShareButton";
import { Badge, Tag, RoleBadge, VerifiedBadge, FlairLabel } from "./ui";
import { Icon } from "./icons";
import { AttachmentThumb, fileUrl } from "./AttachmentList";
import { ViewableImage } from "./ImageViewer";
import { RowMenu } from "./RowActions";
import { Hideable } from "./Hideable";
import { MentionText } from "./MentionText";
import { ReadMoreBody } from "./ReadMoreBody";
import { TrackedRepoLink } from "./TrackedRepoLink";

export function statusBadge(post: Posts) {
  if (post.status === "shipped") return <Badge variant="shipped">shipped</Badge>;
  if (post.status === "in_progress") return <Badge variant="info">in progress</Badge>;
  if (post.status === "abandoned") return <Badge variant="error">abandoned</Badge>;
  return null;
}

function CommunityMark({ community }: { community: Communities }) {
  return (
    <span
      aria-hidden="true"
      className="w-5 h-5 rounded-[5px] inline-block shrink-0"
      style={{ background: community.color || "#7cb4ff" }}
    />
  );
}

function ActionRow({
  targetType,
  targetId,
  targetHref,
  score,
  vote,
  commentsCount,
  commentsLabel,
  attachmentsCount,
  allowDownvote = true,
}: {
  targetType: "post" | "secret";
  targetId: string;
  targetHref: string;
  score: number;
  vote: number | null;
  commentsCount: number;
  commentsLabel: string;
  attachmentsCount: number;
  allowDownvote?: boolean;
}) {
  return (
    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
      <VotePill targetType={targetType} targetId={targetId} score={score} vote={vote} layout="horizontal" allowDownvote={allowDownvote} />
      <Link
        href={targetHref}
        className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-btn text-[13px] text-tx-meta hover:text-tx-primary hover:bg-raised transition-colors duration-state"
      >
        <Icon name="comment" size={15} /> {commentsCount} {commentsLabel}
      </Link>
      <ShareButton href={targetHref} />
      {attachmentsCount > 0 && (
        <span className="ml-auto inline-flex items-center gap-1.5 text-[13px] text-tx-meta pr-1" aria-label={`${attachmentsCount} attachments`}>
          <Icon name="clip" size={15} /> {attachmentsCount}
        </span>
      )}
    </div>
  );
}

function ImageGallery({ attachments }: { attachments: Attachments[] }) {
  const images = attachments.filter((a) => a.kind === "image").slice(0, 4);
  if (images.length === 0) return null;
  return (
    <div className="feed-compact-hide mt-3 grid grid-cols-2 gap-2">
      {images.map((a) => (
        <div key={a.$id} className="aspect-[16/10] max-h-[280px] w-full overflow-hidden rounded-[10px] border border-line-input bg-raised">
          <ViewableImage src={fileUrl(a)} alt={a.name} caption={a.name} />
        </div>
      ))}
    </div>
  );
}

export interface RowProps {
  post: Posts;
  author: Users | null;
  community: Communities | null;
  vote: number | null;
  attachments?: Attachments[];
  saved?: boolean;
  isLoggedIn?: boolean;
  viewerId?: string | null;
  viewerIsAdmin?: boolean;
  /** Viewer moderates this post's community (creator or community admin). */
  canModerateCommunity?: boolean;
  /** Viewer may pin/unpin this post. */
  canPin?: boolean;
}

function needsLine(post: Posts) {
  if (isBlankValue(post.looking_for) || post.collab_intent === "none") return null;
  const text = post.looking_for!.trim();
  return post.collab_intent === "seeking_teammates" ? `needs ${text}` : text;
}

function BadgeRow({ post }: { post: Posts }) {
  const needs = needsLine(post);
  const hasBadges = !!post.is_pinned || (post.type === "project" ? !!post.status : true);
  if (!hasBadges && !post.is_open_to_collab && post.collab_intent === "none" && !needs && !(post.tech_stack?.length) && !post.repo_url) return null;
  return (
    <div className="feed-compact-hide flex items-center gap-1.5 mt-2.5 flex-wrap">
      {post.is_pinned && <Badge variant="collab">Pinned</Badge>}
      {post.type === "project" ? statusBadge(post) : <Badge variant="info">discussion</Badge>}
      {(post.is_open_to_collab || post.collab_intent === "seeking_teammates") && <Badge variant="collab">open to collab</Badge>}
      {post.compensation === "paid" && <Badge variant="shipped">Paid gig</Badge>}
      {post.collab_intent === "seeking_team" && <Badge variant="info">looking to join</Badge>}
      {needs && <span className="text-[13px] text-tx-meta">{needs}</span>}
      {(post.tech_stack ?? []).map((t) => <Tag key={t}>{t}</Tag>)}
      {post.repo_url && (
        <TrackedRepoLink postId={post.$id} href={post.repo_url} className="inline-flex items-center min-h-[32px] px-1 text-[13px] text-accent hover:brightness-110 transition duration-state">Repo ↗</TrackedRepoLink>
      )}
      {post.live_url && (
        <a href={post.live_url} target="_blank" rel="noreferrer" className="inline-flex items-center min-h-[32px] px-1 text-[13px] text-accent hover:brightness-110 transition duration-state">Live ↗</a>
      )}
    </div>
  );
}

function PostMeta({ post, author, community, isLoggedIn, viewerId, saved, viewerIsAdmin, canModerateCommunity, canPin }: RowProps) {
  const isAuthor = !!viewerId && viewerId === post.author_id;
  return (
    <div className="flex items-center gap-2 flex-wrap text-[13px] text-tx-meta min-w-0">
      {community && <CommunityMark community={community} />}
      {community && (
        <Link href={`/c/${community.slug}`} className="font-medium text-tx-primary hover:text-accent transition-colors duration-state shrink-0">c/{community.slug}</Link>
      )}
      {community && author && <span aria-hidden="true" className="shrink-0">·</span>}
      {author && (
        <Link href={`/u/${author.username}`} className="hover:text-accent transition-colors duration-state truncate">@{author.username}</Link>
      )}
      {author && <RoleBadge isFounder={author.is_founder} isAdmin={author.role === "admin"} />}
      {author?.is_usted_verified && <VerifiedBadge />}
      {author && <FlairLabel level={author.flair_level} dept={author.flair_dept} />}
      <span aria-hidden="true" className="shrink-0">·</span>
      <span className="shrink-0">{timeAgo(post.$createdAt)}</span>
      <span className="ml-auto shrink-0 -mr-1">
        <RowMenu
          targetType="post"
          targetId={post.$id}
          targetHref={`/post/${post.$id}`}
          isAuthor={isAuthor}
          isLoggedIn={!!isLoggedIn}
          initialSaved={!!saved}
          canEdit={isAuthor}
          isAdminViewer={!!viewerIsAdmin}
          canModerate={!!canModerateCommunity}
          canPin={!!canPin}
          initialPinned={!!post.is_pinned}
        />
      </span>
    </div>
  );
}

export function PostRow(props: RowProps) {
  const { post, attachments = [] } = props;
  const isProject = post.type === "project";
  return (
    <Hideable hideKey={`post:${post.$id}`}>
      <article className="px-[18px] pt-4 pb-2.5 border-b border-line last:border-0 hover:bg-row-hover transition-colors duration-state">
        <PostMeta {...props} />
        <div className="flex gap-3 mt-1.5">
          <div className="flex-1 min-w-0">
            <Link href={`/post/${post.$id}`} className="block text-post-title text-tx-strong hover:text-accent transition-colors duration-state line-clamp-2">
              {post.title}
            </Link>
            {post.body && !isBlankValue(post.body) && (
              <ReadMoreBody href={`/post/${post.$id}`} wrapperClassName="feed-compact-hide" className="line-clamp-3 text-[14.5px] leading-[21px] text-tx-body mt-1">
                <MentionText text={post.body} />
              </ReadMoreBody>
            )}
          </div>
          {isProject && (
            <Link href={`/post/${post.$id}`} aria-label={`Open ${post.title}`} className="shrink-0 self-start mt-0.5 hidden sm:block">
              <AttachmentThumb attachments={attachments} />
            </Link>
          )}
        </div>
        <BadgeRow post={post} />
        {!isProject && <ImageGallery attachments={attachments} />}
        <ActionRow
          targetType="post"
          targetId={post.$id}
          targetHref={`/post/${post.$id}#comments`}
          score={post.upvotes ?? 0}
          vote={props.vote}
          commentsCount={post.comment_count ?? 0}
          commentsLabel="comments"
          attachmentsCount={attachments.length}
        />
      </article>
    </Hideable>
  );
}

export function ProjectRow(props: RowProps) {
  // Projects use the same tight anatomy; cover thumb handled inside PostRow for type=project.
  return <PostRow {...props} />;
}

export interface SecretRowProps {
  secret: Secrets;
  vote: number | null;
  attachments?: Attachments[];
  showRepliesLink?: boolean;
  saved?: boolean;
  isLoggedIn?: boolean;
  viewerId?: string | null;
  /** Only set server-side when the viewer is the secret's author (or an admin) — everyone else sees "anonymous". */
  authorUsername?: string | null;
  viewerIsAdmin?: boolean;
  /** Detail pages: render the body in full (no clamp, no Read more). */
  full?: boolean;
}

export function SecretRow({
  secret,
  vote,
  attachments = [],
  showRepliesLink = true,
  saved = false,
  isLoggedIn = false,
  viewerId = null,
  authorUsername = null,
  viewerIsAdmin = false,
  full = false,
}: SecretRowProps) {
  const isAuthor = !!viewerId && viewerId === secret.author_id;
  return (
    <Hideable hideKey={`secret:${secret.$id}`}>
      <article className="px-[18px] pt-4 pb-2.5 border-b border-line last:border-0 hover:bg-row-hover transition-colors duration-state">
        <div className="flex items-center gap-2 text-[13px] text-tx-meta">
          <span aria-hidden="true" className="w-5 h-5 rounded-full grid place-items-center border shrink-0" style={{ color: "var(--badge-secret-text)", background: "var(--badge-secret-bg)", borderColor: "var(--badge-secret-border)" }}>
            <Icon name="ghost" size={12} />
          </span>
          <span>anonymous</span>
          {authorUsername && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-tx-primary font-medium">@{authorUsername}</span>
              {isAuthor && <span>· you</span>}
            </>
          )}
          <span aria-hidden="true">·</span>
          <span>{timeAgo(secret.$createdAt)}</span>
          <span className="ml-auto shrink-0 -mr-1">
            <RowMenu
              targetType="secret"
              targetId={secret.$id}
              targetHref={`/secrets/${secret.$id}`}
              isAuthor={isAuthor}
              isLoggedIn={!!isLoggedIn}
              initialSaved={!!saved}
              isAdminViewer={!!viewerIsAdmin}
              initialBody={secret.body}
            />
          </span>
        </div>
        {full ? (
          <p className="text-[16px] leading-[24px] text-tx-primary whitespace-pre-wrap mt-2"><MentionText text={secret.body} /></p>
        ) : (
          <ReadMoreBody href={`/secrets/${secret.$id}`} className="line-clamp-6 text-[16px] leading-[24px] text-tx-primary whitespace-pre-wrap mt-2">
            <MentionText text={secret.body} />
          </ReadMoreBody>
        )}
        <ImageGallery attachments={attachments} />
        <div className="feed-compact-hide mt-2.5">
          <Badge variant="secret">secret</Badge>
        </div>
        <ActionRow
          targetType="secret"
          targetId={secret.$id}
          targetHref={`/secrets/${secret.$id}`}
          score={secret.upvotes ?? 0}
          vote={vote}
          commentsCount={secret.comment_count ?? 0}
          commentsLabel="replies"
          attachmentsCount={0}
        />
        {!showRepliesLink && <span className="sr-only">Secret detail</span>}
      </article>
    </Hideable>
  );
}

// Backwards-compatible names used during migration
export { PostRow as PostCard };
export { SecretRow as SecretCard };
