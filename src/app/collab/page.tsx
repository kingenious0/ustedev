import Link from "next/link";
import { getCurrentUser } from "@/server/auth";
import { listPosts, getUsersByIds, getCommunitiesByIds, getVotesFor, listAttachmentsFor, getSavesFor } from "@/server/repos";
import { ProjectRow, PostRow } from "@/components/PostCard";
import { EmptyState, Card, chipLinkCls, chipStyle } from "@/components/ui";
import { RailSlot } from "@/components/RailSlot";
import type { Posts } from "@/server/generated/appwrite/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Collab board" };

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
    posts = (await listPosts({ collabIntent: "seeking_team", limit: 50 })).rows;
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

  const [authors, communities, votes, attachments, saves] = await Promise.all([
    getUsersByIds(posts.map((p) => p.author_id)),
    getCommunitiesByIds(posts.map((p) => p.community_id ?? "")),
    getVotesFor(viewer?.$id ?? null, "post", posts.map((p) => p.$id)),
    listAttachmentsFor("post", posts.map((p) => p.$id)),
    getSavesFor(viewer?.$id ?? null, "post", posts.map((p) => p.$id)),
  ]);

  const tab = (key: string, label: string) => (
    <Link key={key} href={key === "all" ? "/collab" : `/collab?filter=${key}`} aria-pressed={filter === key} className={chipLinkCls(filter === key)} style={chipStyle(filter === key)}>{label}</Link>
  );

  return (
    <div>
      <h1 className="text-page-title text-tx-strong">Collab board</h1>
      <p className="text-[14.5px] text-tx-body mt-1">
        Every project here is marked <span className="text-tx-primary">Open to collab</span> by its author, or someone is looking to join a team.
      </p>
      <div className="flex items-center gap-2 mt-[18px] mb-3.5 flex-wrap">
        {tab("all", "All")}
        {tab("teammates", "Looking for teammates")}
        {tab("join", "Looking to join")}
      </div>

      <Card className="overflow-hidden">
        {posts.length === 0 ? (
          <EmptyState title="Nothing here yet. Be the first." body="Mark a project open to collab, or post that you're looking to join a team." />
        ) : (
          posts.map((p) =>
            p.type === "project" ? (
              <ProjectRow key={p.$id} post={p} author={authors.get(p.author_id) ?? null} community={p.community_id ? communities.get(p.community_id) ?? null : null} vote={votes.get(p.$id) ?? null} attachments={attachments.get(p.$id) ?? []} saved={saves.get(p.$id) ?? false} isLoggedIn={!!viewer} viewerId={viewer?.$id ?? null} />
            ) : (
              <PostRow key={p.$id} post={p} author={authors.get(p.author_id) ?? null} community={p.community_id ? communities.get(p.community_id) ?? null : null} vote={votes.get(p.$id) ?? null} attachments={attachments.get(p.$id) ?? []} saved={saves.get(p.$id) ?? false} isLoggedIn={!!viewer} viewerId={viewer?.$id ?? null} />
            ),
          )
        )}
      </Card>

      <RailSlot>
        <Card className="p-4">
          <h2 className="font-semibold text-tx-strong text-[14px] mb-3">How collab works here</h2>
          <p className="text-[14px] leading-[21px] text-tx-body">
            Post a project with what you need, or post that you&apos;re looking to join. Open the post and use <span className="text-tx-primary font-medium">I can help</span> — the author gets your username in their notifications.
          </p>
          <Link href={viewer ? "/submit?type=project" : "/login"} className="mt-3.5 w-full inline-flex items-center justify-center bg-accent text-on-accent font-semibold text-[14px] px-4 py-2.5 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state">
            Post a project
          </Link>
        </Card>
      </RailSlot>
    </div>
  );
}
