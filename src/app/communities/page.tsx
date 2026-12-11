import Link from "next/link";
import { getCurrentUser } from "@/server/auth";
import { listCommunities, listMemberships } from "@/server/repos";
import { JoinButton } from "@/components/ToggleButtons";
import { EmptyState } from "@/components/EmptyState";

export const dynamic = "force-dynamic";

function mark(slug: string) {
  const parts = slug.split(/[-_]/).filter(Boolean);
  if (parts.length > 1) return (parts[0][0] + parts[1][0]).toLowerCase();
  return slug.slice(0, 2).toLowerCase();
}

export default async function CommunitiesPage({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const sp = await searchParams;
  const filter = ["joined", "popular"].includes(sp.filter ?? "") ? sp.filter : "all";
  const viewer = await getCurrentUser();
  const res = await listCommunities(100);
  const memberships = viewer ? await listMemberships(viewer.$id) : null;
  const joinedIds = new Set((memberships?.rows ?? []).map((m) => m.community_id));

  let communities = res.rows;
  if (filter === "joined") communities = communities.filter((c) => joinedIds.has(c.$id));

  const tab = (key: string, label: string) => (
    <Link key={key} href={key === "all" ? "/communities" : `/communities?filter=${key}`} className={`font-label text-label-md transition-colors duration-state-change ease-state-change ${filter === key ? "text-accent" : "text-text-meta hover:text-accent"}`}>{label}</Link>
  );

  return (
    <div>
      <h1 className="font-headline text-headline-lg text-text-primary">Communities</h1>
      <p className="font-body text-body-md text-text-body mt-1">one topic each. post where it belongs.</p>
      <div className="flex items-center gap-lg mt-lg pb-md">
        {tab("all", "All")}
        {tab("joined", "Joined")}
        {tab("popular", "Popular")}
      </div>
      <div>
        {communities.length === 0 ? (
          <EmptyState title="Nothing here yet. Be the first." body={filter === "joined" ? "You haven't joined any communities yet." : undefined} />
        ) : (
          communities.map((c) => (
            <article key={c.$id} className="flex items-start gap-md border-b border-border-subtle py-md">
              <Link href={`/c/${c.slug}`} className="w-[32px] h-[32px] shrink-0 border border-border-hairline bg-surface-container flex items-center justify-center font-label text-label-md text-text-secondary hover:text-accent transition-colors duration-state-change ease-state-change">
                {mark(c.slug)}
              </Link>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-md flex-wrap">
                  <Link href={`/c/${c.slug}`} className="font-label text-label-md text-text-primary hover:text-accent transition-colors duration-state-change ease-state-change">c/{c.slug}</Link>
                  <span className="font-label text-label-sm text-text-faint">{c.member_count ?? 0} members</span>
                </div>
                <p className="text-text-body text-[13px] leading-[20px] mt-1">{c.name}</p>
                {c.description && <p className="text-text-body text-[13px] leading-[20px] line-clamp-2">{c.description}</p>}
              </div>
              <div className="shrink-0 pt-1">
                {viewer ? (
                  <JoinButton communityId={c.$id} initialJoined={joinedIds.has(c.$id)} />
                ) : (
                  <Link href="/login" className="font-label text-label-md text-accent hover:text-text-primary transition-colors duration-state-change ease-state-change">Join</Link>
                )}
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
