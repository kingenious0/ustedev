import Link from "next/link";
import { getCurrentUser } from "@/server/auth";
import { listPosts, listSecrets, getUsersByIds, getCommunitiesByIds, getVotesFor, listAttachmentsFor } from "@/server/repos";
import { PostRow, SecretRow } from "@/components/PostCard";
import { EmptyState, Card, Badge } from "@/components/ui";
import { Avatar } from "@/components/Avatar";
import { RailSlot } from "@/components/RailSlot";
import { timeAgo } from "@/lib/format";
import type { Posts, Secrets } from "@/server/generated/appwrite/types";

export const dynamic = "force-dynamic";

type Filter = "all" | "projects" | "discussion" | "secrets";
type Sort = "hot" | "new" | "top";

function hotScore(score: number, createdIso: string): number {
  const ageH = Math.max(0, (Date.now() - new Date(createdIso).getTime()) / 3600000);
  return score / Math.pow(ageH + 2, 1.5);
}

export default async function HomePage({ searchParams }: { searchParams: Promise<{ filter?: string; sort?: string; page?: string }> }) {
  const sp = await searchParams;
  const filter: Filter = (["projects", "discussion", "secrets"].includes(sp.filter ?? "") ? sp.filter : "all") as Filter;
  const sort: Sort = sp.sort === "top" || sp.sort === "new" ? sp.sort : "hot";
  const page = Math.max(0, parseInt(sp.page ?? "0", 10) || 0);
  const viewer = await getCurrentUser();

  const postType = filter === "projects" ? "project" : filter === "discussion" ? "discussion" : undefined;
  const limit = 15;
  const isHot = sort === "hot";

  const [postsRes, secretsRes] = await Promise.all([
    filter === "secrets"
      ? Promise.resolve({ rows: [] as Posts[], total: 0 })
      : listPosts({ type: postType, sort: sort === "top" ? "top" : "new", limit: isHot ? 50 : limit, offset: isHot ? 0 : page * limit }),
    filter === "projects" || filter === "discussion"
      ? Promise.resolve({ rows: [] as Secrets[], total: 0 })
      : listSecrets(isHot ? 30 : filter === "all" ? 10 : limit, isHot ? 0 : filter === "all" ? page * 10 : page * limit, sort === "top" ? "top" : "new"),
  ]);

  let posts = postsRes.rows;
  let secrets = secretsRes.rows;
  type Item = { kind: "post"; at: string; score: number; post: Posts } | { kind: "secret"; at: string; score: number; secret: Secrets };
  let items: Item[] = [
    ...posts.map((p) => ({ kind: "post" as const, at: p.$createdAt, score: p.upvotes ?? 0, post: p })),
    ...secrets.map((s) => ({ kind: "secret" as const, at: s.$createdAt, score: s.upvotes ?? 0, secret: s })),
  ];
  if (isHot) {
    items.sort((a, b) => hotScore(b.score, b.at) - hotScore(a.score, a.at));
    items = items.slice(page * limit, page * limit + limit);
    posts = items.filter((i): i is Extract<Item, { kind: "post" }> => i.kind === "post").map((i) => i.post);
    secrets = items.filter((i): i is Extract<Item, { kind: "secret" }> => i.kind === "secret").map((i) => i.secret);
  } else if (sort === "top") {
    items.sort((a, b) => b.score - a.score || b.at.localeCompare(a.at));
  } else {
    items.sort((a, b) => b.at.localeCompare(a.at));
  }

  const [authors, communities, postVotes, secretVotes, postAttachments, secretAttachments, collabRes, openRes, shippedRes] = await Promise.all([
    getUsersByIds(posts.map((p) => p.author_id)),
    getCommunitiesByIds(posts.map((p) => p.community_id ?? "")),
    getVotesFor(viewer?.$id ?? null, "post", posts.map((p) => p.$id)),
    getVotesFor(viewer?.$id ?? null, "secret", secrets.map((s) => s.$id)),
    listAttachmentsFor("post", posts.map((p) => p.$id)),
    listAttachmentsFor("secret", secrets.map((s) => s.$id)),
    listPosts({ collabIntent: "seeking_teammates", limit: 3 }),
    listPosts({ openToCollab: true, limit: 3 }),
    listPosts({ type: "project", status: "shipped", limit: 100 }),
  ]);
  const collabMap = new Map<string, Posts>();
  [...collabRes.rows, ...openRes.rows].forEach((p) => collabMap.set(p.$id, p));
  const collabPosts = [...collabMap.values()].slice(0, 3);
  const collabAuthors = await getUsersByIds(collabPosts.map((p) => p.author_id));

  const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
  const shippedCounts = new Map<string, number>();
  for (const p of shippedRes.rows) {
    if (new Date(p.$createdAt).getTime() >= weekAgo) shippedCounts.set(p.author_id, (shippedCounts.get(p.author_id) ?? 0) + 1);
  }
  const builders = [...shippedCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const builderUsers = await getUsersByIds(builders.map(([id]) => id));

  const mk = (f: string, s: string) => `/?filter=${f}&sort=${s}`;
  const segCls = (active: boolean) =>
    `px-3 py-1 rounded-md text-[14px] leading-[20px] min-h-[32px] inline-flex items-center transition-colors duration-state ${active ? "text-tx-strong font-medium" : "text-tx-body hover:text-tx-primary"}`;
  const segStyle = (active: boolean) => (active ? { background: "var(--segment-active)" } : undefined);
  const hasMore = items.length === limit;

  return (
    <div>
      {/* Composer */}
      <Card className="px-4 py-3.5 flex items-center gap-3">
        {viewer ? (
          <Link href={`/u/${viewer.username}`} aria-label="Your profile"><Avatar username={viewer.username} url={viewer.avatar_url} size={36} /></Link>
        ) : (
          <Avatar username="you" size={36} />
        )}
        <Link
          href={viewer ? "/submit?type=discussion" : "/login"}
          className="flex-1 min-h-[40px] inline-flex items-center px-3.5 rounded-btn border border-line-input bg-canvas text-tx-meta text-[14.5px] hover:border-line-emphasis transition-colors duration-state"
        >
          Share what you&apos;re building or ask something...
        </Link>
        <Link href={viewer ? "/submit?type=discussion" : "/login"} className="hidden sm:inline-flex"><Badge variant="info" className="!px-2.5 !py-1.5">text</Badge></Link>
        <Link href={viewer ? "/submit?type=project" : "/login"} className="hidden sm:inline-flex"><Badge variant="collab" className="!px-2.5 !py-1.5">project</Badge></Link>
      </Card>

      {/* Sort + filter row */}
      <div className="flex items-center justify-between gap-3 mt-5 mb-3 flex-wrap">
        <div className="inline-flex items-center gap-1 rounded-[9px] border border-line p-[3px]" style={{ background: "var(--segment-bg)" }} role="tablist" aria-label="Sort feed">
          <Link href={mk(filter, "hot")} role="tab" aria-selected={sort === "hot"} className={segCls(sort === "hot")} style={segStyle(sort === "hot")}>Hot</Link>
          <Link href={mk(filter, "new")} role="tab" aria-selected={sort === "new"} className={segCls(sort === "new")} style={segStyle(sort === "new")}>New</Link>
          <Link href={mk(filter, "top")} role="tab" aria-selected={sort === "top"} className={segCls(sort === "top")} style={segStyle(sort === "top")}>Top</Link>
        </div>
        <div className="flex items-center gap-4 text-[14px]">
          {(["all", "projects", "discussion", "secrets"] as Filter[]).map((f) => (
            <Link key={f} href={mk(f, sort)} className={`min-h-[44px] inline-flex items-center transition-colors duration-state ${filter === f ? "text-tx-strong font-medium" : "text-tx-meta hover:text-tx-primary"}`}>
              {f === "all" ? "All" : f === "projects" ? "Projects" : f === "discussion" ? "Discussion" : "Secrets"}
            </Link>
          ))}
        </div>
      </div>

      {/* Feed list */}
      <Card className="overflow-hidden">
        {items.length === 0 ? (
          <EmptyState title="Nothing here yet. Be the first." body="Post a project, start a discussion, or drop a secret." />
        ) : (
          items.map((item) =>
            item.kind === "post" ? (
              <PostRow
                key={item.post.$id}
                post={item.post}
                author={authors.get(item.post.author_id) ?? null}
                community={item.post.community_id ? communities.get(item.post.community_id) ?? null : null}
                vote={postVotes.get(item.post.$id) ?? null}
                attachments={postAttachments.get(item.post.$id) ?? []}
              />
            ) : (
              <SecretRow key={item.secret.$id} secret={item.secret} vote={secretVotes.get(item.secret.$id) ?? null} attachments={secretAttachments.get(item.secret.$id) ?? []} />
            ),
          )
        )}
      </Card>

      {hasMore && (
        <div className="py-5 text-center">
          <Link href={`/?filter=${filter}&sort=${sort}&page=${page + 1}`} className="inline-flex items-center min-h-[44px] text-accent text-[14px] font-medium hover:brightness-110">Load more</Link>
        </div>
      )}

      <RailSlot>
        <Card className="p-4">
          <h2 className="font-semibold text-tx-strong text-[14px] mb-3">Looking for collaborators</h2>
          {collabPosts.length === 0 ? (
            <p className="text-[13.5px] text-tx-meta leading-[20px]">No open collab posts right now. Mark a project open to collab and it will show here.</p>
          ) : (
            collabPosts.map((p) => (
              <Link key={p.$id} href={`/post/${p.$id}`} className="block py-2.5 border-b border-line last:border-0 group">
                <span className="block text-tx-primary font-medium text-[14px] leading-[20px] group-hover:text-accent transition-colors duration-state">{p.title}</span>
                <span className="block text-[13px] text-tx-meta mt-0.5">
                  {p.looking_for || (p.tech_stack ?? []).join(" · ") || `by @${collabAuthors.get(p.author_id)?.username ?? "someone"}`}
                </span>
              </Link>
            ))
          )}
        </Card>
        {builders.length > 0 && (
          <Card className="p-4">
            <h2 className="font-semibold text-tx-strong text-[14px] mb-3">Builders this week</h2>
            {builders.map(([authorId, count]) => {
              const u = builderUsers.get(authorId);
              if (!u) return null;
              return (
                <Link key={authorId} href={`/u/${u.username}`} className="flex items-center gap-2.5 mb-3 last:mb-0 group">
                  <Avatar username={u.username} url={u.avatar_url} size={28} />
                  <span className="flex-1 text-tx-primary text-[14px] group-hover:text-accent transition-colors duration-state">@{u.username}</span>
                  <span className="font-mono text-[12px] text-tx-meta">{count} shipped</span>
                </Link>
              );
            })}
          </Card>
        )}
        <p className="text-[13px] text-tx-meta px-1">Campus only. Be honest, not cruel.</p>
        <span className="sr-only">{timeAgo(new Date().toISOString())}</span>
      </RailSlot>
    </div>
  );
}
