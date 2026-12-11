import Link from "next/link";
import { getCurrentUser } from "@/server/auth";
import { listPosts, listSecrets, getUsersByIds, getCommunitiesByIds, getVotesFor } from "@/server/repos";
import { PostCard, SecretCard } from "@/components/PostCard";
import { InlineComposer } from "@/components/InlineComposer";
import { EmptyState } from "@/components/EmptyState";

export const dynamic = "force-dynamic";

type Filter = "all" | "projects" | "discussion" | "secrets";

function filterLink(href: string, label: string, active: boolean) {
  return (
    <Link key={href} href={href} className={`font-label text-label-md transition-colors duration-state-change ease-state-change ${active ? "text-accent" : "text-text-meta hover:text-accent"}`}>
      {label}
    </Link>
  );
}

export default async function HomePage({ searchParams }: { searchParams: Promise<{ filter?: string; sort?: string; page?: string }> }) {
  const sp = await searchParams;
  const filter: Filter = (["projects", "discussion", "secrets"].includes(sp.filter ?? "") ? sp.filter : "all") as Filter;
  const sort = sp.sort === "top" ? "top" : "new";
  const page = Math.max(0, parseInt(sp.page ?? "0", 10) || 0);
  const viewer = await getCurrentUser();

  const postType = filter === "projects" ? "project" : filter === "discussion" ? "discussion" : undefined;
  const limit = 15;
  const [postsRes, secretsRes] = await Promise.all([
    filter === "secrets"
      ? Promise.resolve({ rows: [] as never[], total: 0 })
      : listPosts({ type: postType, sort, limit: filter === "all" ? limit : limit, offset: page * limit }),
    filter === "projects" || filter === "discussion"
      ? Promise.resolve({ rows: [] as never[], total: 0 })
      : listSecrets(filter === "all" ? 10 : limit, filter === "all" ? page * 10 : page * limit, sort),
  ]);

  const posts = postsRes.rows as Awaited<ReturnType<typeof listPosts>>["rows"];
  const secrets = secretsRes.rows as Awaited<ReturnType<typeof listSecrets>>["rows"];
  const [authors, communities, postVotes, secretVotes] = await Promise.all([
    getUsersByIds(posts.map((p) => p.author_id)),
    getCommunitiesByIds(posts.map((p) => p.community_id ?? "")),
    getVotesFor(viewer?.$id ?? null, "post", posts.map((p) => p.$id)),
    getVotesFor(viewer?.$id ?? null, "secret", secrets.map((s) => s.$id)),
  ]);

  type Item = { kind: "post"; at: string; post: (typeof posts)[number] } | { kind: "secret"; at: string; secret: (typeof secrets)[number] };
  const items: Item[] = [
    ...posts.map((p) => ({ kind: "post" as const, at: p.$createdAt, post: p })),
    ...secrets.map((s) => ({ kind: "secret" as const, at: s.$createdAt, secret: s })),
  ];
  items.sort((a, b) => (sort === "top" ? 0 : b.at.localeCompare(a.at)));
  if (sort === "top") {
    items.sort((a, b) => {
      const av = a.kind === "post" ? a.post.upvotes ?? 0 : a.secret.upvotes ?? 0;
      const bv = b.kind === "post" ? b.post.upvotes ?? 0 : b.secret.upvotes ?? 0;
      return bv - av || b.at.localeCompare(a.at);
    });
  }

  const mk = (f: string) => `/?filter=${f}&sort=${sort}`;
  const hasMore = posts.length === limit || (filter === "all" && secrets.length === 10) || (filter === "secrets" && secrets.length === limit);

  return (
    <div>
      <div className="flex items-end justify-between gap-md flex-wrap">
        <h1 className="font-headline text-headline-lg text-text-primary">Feed</h1>
        <div className="flex items-center gap-md font-label text-label-md">
          <Link href={`/?filter=${filter}&sort=new`} className={sort === "new" ? "text-accent" : "text-text-meta hover:text-accent"}>New</Link>
          <span className="text-text-faint">·</span>
          <Link href={`/?filter=${filter}&sort=top`} className={sort === "top" ? "text-accent" : "text-text-meta hover:text-accent"}>Top</Link>
        </div>
      </div>
      <div className="flex items-center gap-lg mt-md pb-md">
        {filterLink(mk("all"), "All", filter === "all")}
        {filterLink(mk("projects"), "Projects", filter === "projects")}
        {filterLink(mk("discussion"), "Discussion", filter === "discussion")}
        {filterLink(mk("secrets"), "Secrets", filter === "secrets")}
      </div>
      <InlineComposer isLoggedIn={!!viewer} />

      <div className="mt-xs">
        {items.length === 0 ? (
          <EmptyState title="Nothing here yet. Be the first." body={viewer ? "Post a project, start a discussion, or drop a secret." : "Sign in, then post the first thing."} />
        ) : (
          items.map((item) =>
            item.kind === "post" ? (
              <PostCard
                key={item.post.$id}
                post={item.post}
                author={authors.get(item.post.author_id) ?? null}
                community={item.post.community_id ? communities.get(item.post.community_id) ?? null : null}
                vote={postVotes.get(item.post.$id) ?? null}
              />
            ) : (
              <SecretCard key={item.secret.$id} secret={item.secret} vote={secretVotes.get(item.secret.$id) ?? null} />
            ),
          )
        )}
      </div>
      {hasMore && items.length > 0 && (
        <div className="py-lg text-center">
          <Link href={`/?filter=${filter}&sort=${sort}&page=${page + 1}`} className="font-label text-label-md text-accent hover:text-text-primary transition-colors duration-state-change ease-state-change">Load more</Link>
          {page > 0 && (
            <Link href={`/?filter=${filter}&sort=${sort}&page=${page - 1}`} className="font-label text-label-md text-text-meta hover:text-accent transition-colors duration-state-change ease-state-change ml-lg">Back</Link>
          )}
        </div>
      )}
    </div>
  );
}
