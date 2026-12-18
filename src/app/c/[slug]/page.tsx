import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { getCommunityBySlug, listPosts, getUsersByIds, getVotesFor, findMembership, listAttachmentsFor, getSavesFor } from "@/server/repos";
import { PostRow } from "@/components/PostCard";
import { JoinButton } from "@/components/ToggleButtons";
import { EmptyState, Card, Badge } from "@/components/ui";
import { CommunitySettings } from "@/components/CommunitySettings";
import { avatarColor } from "@/components/Avatar";
import { RailSlot } from "@/components/RailSlot";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function CommunityDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const community = await getCommunityBySlug(slug);
  if (!community) notFound();
  const viewer = await getCurrentUser();
  const [postsRes, membership] = await Promise.all([
    listPosts({ communityId: community.$id, limit: 30 }),
    viewer ? findMembership(viewer.$id, community.$id) : Promise.resolve(null),
  ]);
  const posts = postsRes.rows;
  const [authors, votes, attachments, saves] = await Promise.all([
    getUsersByIds(posts.map((p) => p.author_id ?? "")),
    getVotesFor(viewer?.$id ?? null, "post", posts.map((p) => p.$id)),
    listAttachmentsFor("post", posts.map((p) => p.$id)),
    getSavesFor(viewer?.$id ?? null, "post", posts.map((p) => p.$id)),
  ]);
  const creator = community.created_by ? (await getUsersByIds([community.created_by])).get(community.created_by) ?? null : null;
  const viewerCanModerate = !!viewer && (viewer.role === "admin" || !!viewer.is_founder || community.created_by === viewer.$id || membership?.role === "admin");

  return (
    <div>
      <Link href="/communities" className="inline-flex items-center gap-1.5 text-[14px] text-tx-meta hover:text-tx-primary transition-colors duration-state min-h-[44px]">
        <Icon name="arrowLeft" size={15} /> All communities
      </Link>

      <Card className="p-4 mt-3 flex items-start gap-3.5 flex-wrap">
        <span aria-hidden="true" className="w-12 h-12 rounded-[10px] grid place-items-center font-semibold text-[19px] text-[#0e0e10] shrink-0" style={{ background: community.color || avatarColor("c/" + community.slug) }}>
          {(community.slug[0] || "C").toUpperCase()}
        </span>
        <div className="flex-1 min-w-[180px]">
          <h1 className="text-[21px] font-semibold tracking-[-0.01em] text-tx-strong">c/{community.slug}</h1>
          <p className="font-mono text-[12px] text-tx-meta mt-0.5 flex items-center gap-2 flex-wrap">
            <span>{community.member_count ?? 0} members</span>
            {creator && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Created by{" "}
                  <Link href={`/u/${creator.username}`} className="text-tx-body hover:text-accent transition-colors duration-state">@{creator.username}</Link>
                </span>
              </>
            )}
            {viewerCanModerate && <Badge variant="neutral">Community admin</Badge>}
          </p>
          <p className="text-[14.5px] leading-[22px] text-tx-body mt-2">
            <span className="font-medium text-tx-primary">{community.name}</span>
            {community.description ? <span> — {community.description}</span> : null}
          </p>
        </div>
        <div className="shrink-0 flex flex-col items-end gap-2">
          {viewer ? (
            <JoinButton
              communityId={community.$id}
              initialJoined={!!membership}
              initialNotify={!!membership?.notify_new_posts}
              communitySlug={community.slug}
              showNotifyPrompt
            />
          ) : (
            <Link href="/login" className="inline-flex items-center justify-center px-3 py-[5px] rounded-btn border border-line-input text-[13.5px] text-tx-body hover:text-tx-primary min-h-[36px]">Join</Link>
          )}
          {viewerCanModerate && (
            <CommunitySettings communityId={community.$id} initialName={community.name} initialDescription={community.description ?? ""} initialColor={community.color || "#7cb4ff"} />
          )}
        </div>
      </Card>

      <Card className="overflow-hidden mt-4">
        {posts.length === 0 ? (
          <EmptyState title="Nothing here yet. Be the first." body="Post the first thing in this community." />
        ) : (
          posts.map((p) => (
            <PostRow key={p.$id} post={p} author={authors.get(p.author_id ?? "") ?? null} community={community} vote={votes.get(p.$id) ?? null} attachments={attachments.get(p.$id) ?? []} saved={saves.get(p.$id) ?? false} isLoggedIn={!!viewer} viewerId={viewer?.$id ?? null} viewerIsAdmin={viewer?.role === "admin" || !!viewer?.is_founder} canModerateCommunity={viewerCanModerate} canPin={viewerCanModerate} />
          ))
        )}
      </Card>

      <RailSlot>
        <Card className="p-4">
          <h2 className="font-semibold text-tx-strong text-[14px] mb-3">About c/{community.slug}</h2>
          <p className="text-[14px] leading-[21px] text-tx-body">{community.description || "No description yet."}</p>
          <p className="font-mono text-[12px] text-tx-meta mt-3">{community.member_count ?? 0} members · {posts.length} recent posts shown</p>
          <Link href={viewer ? "/submit?type=discussion" : "/login"} className="mt-3.5 w-full inline-flex items-center justify-center bg-accent text-on-accent font-semibold text-[14px] px-4 py-2.5 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state">
            Post in c/{community.slug}
          </Link>
        </Card>
      </RailSlot>
    </div>
  );
}
