import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { getCommunityBySlug, listPosts, getUsersByIds, getVotesFor, findMembership } from "@/server/repos";
import { PostCard } from "@/components/PostCard";
import { JoinButton } from "@/components/ToggleButtons";
import { EmptyState } from "@/components/EmptyState";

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
  const [authors, votes] = await Promise.all([
    getUsersByIds(posts.map((p) => p.author_id)),
    getVotesFor(viewer?.$id ?? null, "post", posts.map((p) => p.$id)),
  ]);

  return (
    <div>
      <Link href="/communities" className="font-label text-label-md text-text-meta hover:text-accent transition-colors duration-state-change ease-state-change">← all communities</Link>
      <div className="flex items-start justify-between gap-md mt-lg pb-lg border-b border-border-hairline">
        <div>
          <h1 className="font-headline text-headline-lg text-text-primary">c/{community.slug}</h1>
          <p className="font-body text-body-md text-text-body mt-1">{community.name}{community.description ? ` — ${community.description}` : ""}</p>
          <p className="font-label text-label-sm text-text-faint mt-sm">{community.member_count ?? 0} members</p>
        </div>
        <div className="shrink-0 pt-1">
          {viewer ? (
            <JoinButton communityId={community.$id} initialJoined={!!membership} />
          ) : (
            <Link href="/login" className="font-label text-label-md text-accent hover:text-text-primary transition-colors duration-state-change ease-state-change">Join</Link>
          )}
        </div>
      </div>
      <div>
        {posts.length === 0 ? (
          <EmptyState title="Nothing here yet. Be the first." body="Post the first thing in this community." />
        ) : (
          posts.map((p) => (
            <PostCard key={p.$id} post={p} author={authors.get(p.author_id) ?? null} community={community} vote={votes.get(p.$id) ?? null} />
          ))
        )}
      </div>
      <div className="py-lg">
        <Link href="/submit" className="font-label text-label-md text-accent hover:text-text-primary transition-colors duration-state-change ease-state-change">Post in c/{community.slug} →</Link>
      </div>
    </div>
  );
}
