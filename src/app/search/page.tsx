import Link from "next/link";
import { getCurrentUser } from "@/server/auth";
import { searchPosts, searchCommunities, searchUsers, getUsersByIds, getCommunitiesByIds, getVotesFor, listAttachmentsFor, getSavesFor } from "@/server/repos";
import { PostRow } from "@/components/PostCard";
import { CommunityCard } from "@/components/CommunityList";
import { Avatar } from "@/components/Avatar";
import { EmptyState, Card } from "@/components/ui";

export const dynamic = "force-dynamic";

export const metadata = { title: "Search" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const viewer = await getCurrentUser();

  if (!q) {
    return (
      <div>
        <h1 className="text-page-title text-tx-strong">Search</h1>
        <p className="text-[14.5px] text-tx-body mt-1 mb-4">Search posts, projects, people and communities.</p>
        <form action="/search" method="get" className="flex gap-2 max-w-[520px]">
          <label htmlFor="search-q" className="sr-only">Search</label>
          <input id="search-q" name="q" placeholder="Try “shuttle” or “webdev”" autoFocus className="flex-1 min-h-[44px] box-border border border-line-input bg-canvas rounded-btn px-3.5 text-[15px] text-tx-primary placeholder:text-tx-meta focus:border-accent focus:outline-none" />
          <button type="submit" className="bg-accent text-on-accent font-semibold text-[14px] px-4 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state">Search</button>
        </form>
      </div>
    );
  }

  const [posts, communitiesList, usersList] = await Promise.all([
    searchPosts(q, 20).catch(() => []),
    searchCommunities(q).catch(() => []),
    searchUsers(q).catch(() => []),
  ]);
  const [authors, communityMap, votes, attachments, saves] = await Promise.all([
    getUsersByIds(posts.map((p) => p.author_id ?? "")),
    getCommunitiesByIds(posts.map((p) => p.community_id ?? "")),
    getVotesFor(viewer?.$id ?? null, "post", posts.map((p) => p.$id)),
    listAttachmentsFor("post", posts.map((p) => p.$id)),
    getSavesFor(viewer?.$id ?? null, "post", posts.map((p) => p.$id)),
  ]);

  const nothing = posts.length === 0 && communitiesList.length === 0 && usersList.length === 0;

  return (
    <div>
      <h1 className="text-page-title text-tx-strong">Search</h1>
      <form action="/search" method="get" className="flex gap-2 max-w-[520px] mt-3 mb-5">
        <label htmlFor="search-q2" className="sr-only">Search</label>
        <input id="search-q2" name="q" defaultValue={q} placeholder="Search..." className="flex-1 min-h-[44px] box-border border border-line-input bg-canvas rounded-btn px-3.5 text-[15px] text-tx-primary placeholder:text-tx-meta focus:border-accent focus:outline-none" />
        <button type="submit" className="bg-accent text-on-accent font-semibold text-[14px] px-4 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state">Search</button>
      </form>

      {nothing ? (
        <EmptyState mascot="thinking" title={`No results for “${q}”.`} body="Try a project name, a stack like nextjs, or someone's handle." />
      ) : (
        <div className="flex flex-col gap-6">
          {posts.length > 0 && (
            <section>
              <h2 className="font-semibold text-tx-strong text-[15px] mb-3">Posts</h2>
              <Card className="overflow-hidden">
                {posts.map((p) => (
                  <PostRow key={p.$id} post={p} author={authors.get(p.author_id ?? "") ?? null} community={p.community_id ? communityMap.get(p.community_id) ?? null : null} vote={votes.get(p.$id) ?? null} attachments={attachments.get(p.$id) ?? []} saved={saves.get(p.$id) ?? false} isLoggedIn={!!viewer} viewerId={viewer?.$id ?? null} />
                ))}
              </Card>
            </section>
          )}
          {usersList.length > 0 && (
            <section>
              <h2 className="font-semibold text-tx-strong text-[15px] mb-3">People</h2>
              <Card className="overflow-hidden divide-y divide-line">
                {usersList.map((u) => (
                  <Link key={u.$id} href={`/u/${u.username}`} className="flex items-center gap-3 px-4 py-3 hover:bg-row-hover transition-colors duration-state min-h-[56px]">
                    <Avatar username={u.username} url={u.avatar_url} size={36} />
                    <span className="flex-1 min-w-0">
                      <span className="block font-mono text-[12px] text-tx-primary">@{u.username}</span>
                      {u.bio && <span className="block text-[13px] text-tx-meta truncate">{u.bio}</span>}
                    </span>
                  </Link>
                ))}
              </Card>
            </section>
          )}
          {communitiesList.length > 0 && (
            <section>
              <h2 className="font-semibold text-tx-strong text-[15px] mb-3">Communities</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {communitiesList.map((c) => (
                  <CommunityCard key={c.$id} c={{ id: c.$id, slug: c.slug, name: c.name, description: c.description ?? "", member_count: c.member_count ?? 0 }} joined={false} isLoggedIn={!!viewer} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
