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
import { PollVote } from "./PollVote";
import { AliasAvatar } from "./AliasAvatar";
import { aliasColorIndex } from "@/lib/alias-display";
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
  hideVote = false,
  viewsCount,
  menu,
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
  hideVote?: boolean;
  /** Inline view count (feed rows) instead of the Post-insights card. */
  viewsCount?: number;
  /** The ⋯ menu, aligned at the right end of the action row. */
  menu?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
      {!hideVote && <VotePill targetType={targetType} targetId={targetId} score={score} vote={vote} layout="horizontal" allowDownvote={allowDownvote} />}
      <Link
        href={targetHref}
        className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-btn text-[13px] text-tx-meta hover:text-tx-primary hover:bg-raised transition-colors duration-state"
      >
        <Icon name="comment" size={15} /> {commentsCount} {commentsLabel}
      </Link>
      <ShareButton href={targetHref} />
      {typeof viewsCount === "number" && viewsCount > 0 && (
        <span className="inline-flex items-center gap-1 h-8 px-2 text-[13px] text-tx-meta" aria-label={`${viewsCount} views`}>
          <Icon name="eye" size={15} /> {viewsCount.toLocaleString("en-US")}
        </span>
      )}
      {attachmentsCount > 0 && (
        <span className="inline-flex items-center gap-1.5 text-[13px] text-tx-meta pr-1" aria-label={`${attachmentsCount} attachments`}>
          <Icon name="clip" size={15} /> {attachmentsCount}
        </span>
      )}
      {menu && <span className="ml-auto shrink-0 -mr-1">{menu}</span>}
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
  /** Poll vote counts per option (counts only). */
  pollCounts?: number[] | null;
  /** Viewer's own poll choice, server-resolved. */
  myPollOption?: number | null;
  /** Server-resolved ownership (sealed-aware for anonymous posts). */
  isOwnPost?: boolean;
  /** Public alias snapshot for anonymous posts ("Anonymous Kenkey"); null/absent = plain Anonymous. */
  aliasName?: string | null;
  /** Total views (daily rollup) shown inline in the action row. Author-only: callers must server-gate this to the viewer's own posts. */
  viewCount?: number;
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
      {post.type === "project" ? statusBadge(post) : post.type === "poll" ? <Badge variant="info">poll</Badge> : post.type === "question" ? <Badge variant="info">question</Badge> : <Badge variant="info">gist</Badge>}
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

function PostMeta({ post, author, community, aliasName }: RowProps) {
  const anonymous = !!post.is_anonymous && post.type !== "project";
  return (
    <div className="flex items-center gap-2 flex-wrap text-[13px] text-tx-meta min-w-0">
      {community && <CommunityMark community={community} />}
      {community && (
        <Link href={`/c/${community.slug}`} className="font-medium text-tx-primary hover:text-accent transition-colors duration-state shrink-0">c/{community.slug}</Link>
      )}
      {community && (author || anonymous) && <span aria-hidden="true" className="shrink-0">·</span>}
      {anonymous ? (
        <>
          {aliasName ? (
            <AliasAvatar aliasName={aliasName} colorIndex={aliasColorIndex(aliasName)} size={32} withName />
          ) : (
            <span aria-hidden="true" className="w-5 h-5 rounded-full grid place-items-center border shrink-0" style={{ color: "var(--badge-secret-text)", background: "var(--badge-secret-bg)", borderColor: "var(--badge-secret-border)" }}>
              <Icon name="ghost" size={12} />
            </span>
          )}
          <span className="font-medium text-tx-primary shrink-0">{aliasName ?? "Anonymous"}</span>
        </>
      ) : author ? (
        <>
          <Link href={`/u/${author.username}`} className="hover:text-accent transition-colors duration-state truncate">@{author.username}</Link>
          <RoleBadge isFounder={author.is_founder} isAdmin={author.role === "admin"} />
          {author.is_usted_verified && <VerifiedBadge />}
          <FlairLabel level={author.flair_level} dept={author.flair_dept} />
        </>
      ) : null}
      <span aria-hidden="true" className="shrink-0">·</span>
      <span className="shrink-0">{timeAgo(post.$createdAt)}</span>
    </div>
  );
}

export function PostRow(props: RowProps) {
  const { post, attachments = [] } = props;
  const isProject = post.type === "project";
  const isPoll = post.type === "poll";
  return (
    <Hideable hideKey={`post:${post.$id}`}>
      <article className="px-[18px] pt-4 pb-2.5 border-b border-line last:border-0 hover:bg-row-hover transition-colors duration-state">
        <PostMeta {...props} />
        <div className="flex gap-3 mt-1.5">
          <div className="flex-1 min-w-0">
            {!isBlankValue(post.title) && (
              <Link href={`/post/${post.$id}`} className="block text-post-title text-tx-strong hover:text-accent transition-colors duration-state line-clamp-2">
                {post.title}
              </Link>
            )}
            {post.body && !isBlankValue(post.body) && (
              <ReadMoreBody href={`/post/${post.$id}`} wrapperClassName="feed-compact-hide" className="line-clamp-3 text-[14.5px] leading-[21px] text-tx-body mt-1">
                <MentionText text={post.body} />
              </ReadMoreBody>
            )}
            {isPoll && (post.poll_options?.length ?? 0) > 0 && (
              <PollVote
                postId={post.$id}
                options={post.poll_options ?? []}
                initialCounts={props.pollCounts ?? []}
                initialMine={props.myPollOption ?? null}
                isLoggedIn={!!props.isLoggedIn}
              />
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
          hideVote={isPoll}
          viewsCount={props.viewCount}
          menu={
            <RowMenu
              targetType="post"
              targetId={post.$id}
              targetHref={`/post/${post.$id}`}
              isAuthor={!!props.isOwnPost}
              isLoggedIn={!!props.isLoggedIn}
              initialSaved={!!props.saved}
              canEdit={!!props.isOwnPost}
              isAdminViewer={!!props.viewerIsAdmin}
              canModerate={!!props.canModerateCommunity}
              canPin={!!props.canPin}
              initialPinned={!!post.is_pinned}
            />
          }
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
  viewerIsAdmin?: boolean;
  /** Detail pages: render the body in full (no clamp, no Read more). */
  full?: boolean;
  /** Server-resolved: viewer authored this anonymous post (sealed link). Enables the author menu. */
  isOwnSecret?: boolean;
}

export function SecretRow({
  secret,
  vote,
  attachments = [],
  showRepliesLink = true,
  saved = false,
  isLoggedIn = false,
  viewerIsAdmin = false,
  full = false,
  isOwnSecret = false,
}: SecretRowProps) {
  // Anonymous rows carry no author_id at all; ownership comes from the sealed link (server-resolved flag).
  const isAuthor = isOwnSecret;
  return (
    <Hideable hideKey={`secret:${secret.$id}`}>
      <article className="px-[18px] pt-4 pb-2.5 border-b border-line last:border-0 hover:bg-row-hover transition-colors duration-state">
        <div className="flex items-center gap-2 text-[13px] text-tx-meta">
          <span aria-hidden="true" className="w-5 h-5 rounded-full grid place-items-center border shrink-0" style={{ color: "var(--badge-secret-text)", background: "var(--badge-secret-bg)", borderColor: "var(--badge-secret-border)" }}>
            <Icon name="ghost" size={12} />
          </span>
          <span>anonymous</span>
          {isAuthor && <span>· you</span>}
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
              canEdit={isAuthor}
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
