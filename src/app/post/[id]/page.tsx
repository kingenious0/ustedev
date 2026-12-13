import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { getPost, getCommunityById, getUsersByIds, listComments, getVotesFor, listPosts, listAttachmentsFor, getSavesFor } from "@/server/repos";
import { timeAgo, isBlankValue } from "@/lib/format";
import { Avatar } from "@/components/Avatar";
import { VotePill } from "@/components/VotePill";
import { RowMenu, SaveButton } from "@/components/RowActions";
import { ShareButton } from "@/components/ShareButton";
import { CommentThread, CommentForm } from "@/components/Comments";
import { buildCommentTree } from "@/server/comments";
import { Badge, Card, Tag } from "@/components/ui";
import { AttachmentList } from "@/components/AttachmentList";
import { RailSlot } from "@/components/RailSlot";
import { CollabHelpButton } from "@/components/CollabHelp";
import { MentionText } from "@/components/MentionText";
import { statusBadge } from "@/components/PostCard";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getPost(id).catch(() => null);
  return { title: post?.title ?? "Post" };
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

  const [authorMap, community, commentsRes, votes, attachmentsMap, shippedRes, saves] = await Promise.all([
    getUsersByIds([post.author_id]),
    post.community_id ? getCommunityById(post.community_id) : Promise.resolve(null),
    listComments("post", post.$id),
    getVotesFor(viewer?.$id ?? null, "post", [post.$id]),
    listAttachmentsFor("post", [post.$id]),
    listPosts({ authorId: post.author_id, type: "project", status: "shipped", limit: 1 }),
    getSavesFor(viewer?.$id ?? null, "post", [post.$id]),
  ]);
  const author = authorMap.get(post.author_id) ?? null;
  const attachments = attachmentsMap.get(post.$id) ?? [];

  const commentRows = [...commentsRes.rows];
  if (sort === "best") commentRows.sort((a, b) => (b.score ?? 0) - (a.score ?? 0) || a.$createdAt.localeCompare(b.$createdAt));
  else if (sort === "new") commentRows.sort((a, b) => b.$createdAt.localeCompare(a.$createdAt));
  else commentRows.sort((a, b) => a.$createdAt.localeCompare(b.$createdAt));

  const commentAuthors = await getUsersByIds(commentRows.map((c) => c.author_id ?? ""));
  const commentVotes = await getVotesFor(viewer?.$id ?? null, "comment", commentRows.map((c) => c.$id));
  const commentSaves = await getSavesFor(viewer?.$id ?? null, "comment", commentRows.map((c) => c.$id));
  const tree = buildCommentTree(commentRows, commentAuthors, {
    isSecret: false,
    postAuthorId: post.author_id,
    viewerIsAdmin: viewer?.role === "admin",
    viewerId: viewer?.$id ?? null,
    votes: commentVotes,
    saves: commentSaves,
  });

  const repoHost = post.repo_url ? (() => { try { return new URL(post.repo_url).hostname.replace(/^www\./, ""); } catch { return "repo"; } })() : "";
  const repoName = post.repo_url ? (() => { try { return new URL(post.repo_url).pathname.replace(/^\//, ""); } catch { return "Repository"; } })() : "";

  const sortLink = (s: string, label: string) => (
    <Link href={`/post/${post.$id}?sort=${s}`} className={`min-h-[44px] inline-flex items-center transition-colors duration-state ${sort === s ? "text-tx-strong font-medium" : "text-tx-meta hover:text-tx-primary"}`}>{label}</Link>
  );

  return (
    <div>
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
        {author && (
          <>
            <Avatar username={author.username} url={author.avatar_url} size={28} />
            <Link href={`/u/${author.username}`} className="font-medium text-tx-primary hover:text-accent transition-colors duration-state">@{author.username}</Link>
          </>
        )}
        <span>{ago(post.$createdAt)}</span>
        {post.edited_at && <span>· edited</span>}
        {post.type === "project" ? statusBadge(post) : <Badge variant="info">discussion</Badge>}
        {(post.is_open_to_collab || post.collab_intent === "seeking_teammates") && <Badge variant="collab">open to collab</Badge>}
        {post.collab_intent === "seeking_team" && <Badge variant="info">looking to join</Badge>}
      </div>

      <h1 className="text-[28px] leading-[35px] font-semibold tracking-[-0.02em] text-tx-strong mt-3">{post.title}</h1>

      {post.body && (
        <div className="mt-4 max-w-[680px] text-reading text-[16.5px] leading-[28px] whitespace-pre-wrap"><MentionText text={post.body} /></div>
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
        <VotePill targetType="post" targetId={post.$id} score={post.upvotes ?? 0} vote={votes.get(post.$id) ?? null} layout="horizontal" />
        <a href="#comments" className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-btn text-[13px] text-tx-meta hover:text-tx-primary hover:bg-raised transition-colors duration-state">
          <Icon name="comment" size={15} /> {post.comment_count ?? 0} comments
        </a>
        <ShareButton href={`/post/${post.$id}`} />
        <SaveButton targetType="post" targetId={post.$id} initialSaved={saves.get(post.$id) ?? false} isLoggedIn={!!viewer} />
        <span className="ml-auto">
          <RowMenu
            targetType="post"
            targetId={post.$id}
            targetHref={`/post/${post.$id}`}
            isAuthor={!!viewer && viewer.$id === post.author_id}
            isLoggedIn={!!viewer}
            initialSaved={saves.get(post.$id) ?? false}
            canEdit={!!viewer && viewer.$id === post.author_id}
          />
        </span>
      </div>

      <div className="mt-5 flex gap-3.5 items-start">
        {viewer && <Avatar username={viewer.username} url={viewer.avatar_url} size={36} />}
        <div className="flex-1 min-w-0">
          <CommentForm targetId={post.$id} targetType="post" isLoggedIn={!!viewer} />
        </div>
      </div>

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

      <CommentThread tree={tree} total={commentRows.filter((c) => !c.is_removed).length} targetId={post.$id} targetType="post" isLoggedIn={!!viewer} showForm={false} />

      <RailSlot>
        {(!isBlankValue(post.looking_for) || post.is_open_to_collab || post.collab_intent !== "none") && (
          <Card className="p-4">
            <h2 className="font-semibold text-tx-strong text-[14px] mb-2.5">Looking for</h2>
            <p className="text-[14px] leading-[21px] text-tx-body mb-3.5">
              {!isBlankValue(post.looking_for) ? post.looking_for : "Collaborators for this project."}
            </p>
            <CollabHelpButton postId={post.$id} isLoggedIn={!!viewer} />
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
