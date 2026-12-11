import Link from "next/link";
import { getCurrentUser } from "@/server/auth";
import { listPosts, getUsersByIds, getCommunitiesByIds, getVotesFor } from "@/server/repos";
import { PostCard } from "@/components/PostCard";
import { EmptyState } from "@/components/EmptyState";
import type { Posts } from "@/server/generated/appwrite/types";

export const dynamic = "force-dynamic";

export default async function CollabPage({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const sp = await searchParams;
  const filter = ["teammates", "join"].includes(sp.filter ?? "") ? sp.filter : "all";
  const viewer = await getCurrentUser();

  let posts: Posts[] = [];
  if (filter === "teammates") {
    const [a, b] = await Promise.all([
      listPosts({ openToCollab: true, limit: 50 }),
      listPosts({ collabIntent: "seeking_teammates", limit: 50 }),
    ]);
    const map = new Map<string, Posts>();
    [...a.rows, ...b.rows].forEach((p) => map.set(p.$id, p));
    posts = [...map.values()];
  } else if (filter === "join") {
    const res = await listPosts({ collabIntent: "seeking_team", limit: 50 });
    posts = res.rows;
  } else {
    const [a, b] = await Promise.all([
      listPosts({ openToCollab: true, limit: 50 }),
      listPosts({ collabIntent: "seeking_team", limit: 50 }),
    ]);
    const map = new Map<string, Posts>();
    [...a.rows, ...b.rows].forEach((p) => map.set(p.$id, p));
    posts = [...map.values()];
  }
  posts.sort((x, y) => y.$createdAt.localeCompare(x.$createdAt));

  const [authors, communities, votes] = await Promise.all([
    getUsersByIds(posts.map((p) => p.author_id)),
    getCommunitiesByIds(posts.map((p) => p.community_id ?? "")),
    getVotesFor(viewer?.$id ?? null, "post", posts.map((p) => p.$id)),
  ]);

  const tab = (key: string, label: string) => (
    <Link key={key} href={key === "all" ? "/collab" : `/collab?filter=${key}`} className={`font-label text-label-md transition-colors duration-state-change ease-state-change ${filter === key ? "text-accent" : "text-text-meta hover:text-accent"}`}>{label}</Link>
  );

  return (
    <div>
      <h1 className="font-headline text-headline-lg text-text-primary">Collab board</h1>
      <p className="font-body text-body-md text-text-body mt-1">
        every project here is marked <span className="text-text-secondary">&lsquo;Open to collab&rsquo;</span> by its author.
      </p>
      <div className="flex items-center gap-lg mt-lg pb-md">
        {tab("all", "All")}
        {tab("teammates", "Looking for teammates")}
        {tab("join", "Looking to join")}
      </div>
      <div>
        {posts.length === 0 ? (
          <EmptyState title="Nothing here yet. Be the first." body="Mark a project open to collab, or post that you're looking to join a team." />
        ) : (
          posts.map((p) => (
            <PostCard
              key={p.$id}
              post={p}
              author={authors.get(p.author_id) ?? null}
              community={p.community_id ? communities.get(p.community_id) ?? null : null}
              vote={votes.get(p.$id) ?? null}
              showStatus={p.type === "project"}
              upvoteOnly={p.type === "project"}
            />
          ))
        )}
      </div>
    </div>
  );
}
