import Link from "next/link";
import { getCurrentUser } from "@/server/auth";
import { listPosts, listSecrets, getUsersByIds, getCommunitiesByIds, getVotesFor, listAttachmentsFor, getSavesFor, getHiddenKeySet, getWelcomeAnnouncement, listMemberships } from "@/server/repos";
import { WelcomeBanner, WelcomeModal } from "@/components/Welcome";
import { PostRow, SecretRow } from "@/components/PostCard";
import { EmptyState, Card } from "@/components/ui";
import { Avatar } from "@/components/Avatar";
import { RailSlot } from "@/components/RailSlot";
import { FeedPostFab } from "@/components/FeedPostFab";
import { Icon } from "@/components/icons";
import { Ted } from "@/components/Ted";
import { DensityToggle } from "@/components/DensityToggle";
import { isBlankValue } from "@/lib/format";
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
  const hiddenKeys = await getHiddenKeySet(viewer?.$id ?? null);
  if (hiddenKeys.size > 0) {
    posts = posts.filter((p) => !hiddenKeys.has(`post:${p.$id}`));
    secrets = secrets.filter((s) => !hiddenKeys.has(`secret:${s.$id}`));
  }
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

  const [viewerMembershipsRes, authors, secretAuthors, communities, postVotes, secretVotes, postAttachments, secretAttachments, postSaves, secretSaves, collabRes, openRes] = await Promise.all([
    viewer ? listMemberships(viewer.$id) : Promise.resolve({ rows: [] as Awaited<ReturnType<typeof listMemberships>>["rows"] }),
    getUsersByIds(posts.map((p) => p.author_id)),
    getUsersByIds(secrets.map((s) => s.author_id)),
    getCommunitiesByIds(posts.map((p) => p.community_id ?? "")),
    getVotesFor(viewer?.$id ?? null, "post", posts.map((p) => p.$id)),
    getVotesFor(viewer?.$id ?? null, "secret", secrets.map((s) => s.$id)),
    listAttachmentsFor("post", posts.map((p) => p.$id)),
    listAttachmentsFor("secret", secrets.map((s) => s.$id)),
    getSavesFor(viewer?.$id ?? null, "post", posts.map((p) => p.$id)),
    getSavesFor(viewer?.$id ?? null, "secret", secrets.map((s) => s.$id)),
    listPosts({ collabIntent: "seeking_teammates", limit: 3 }),
    listPosts({ openToCollab: true, limit: 3 }),
  ]);
  const collabMap = new Map<string, Posts>();
  [...collabRes.rows, ...openRes.rows].forEach((p) => collabMap.set(p.$id, p));
  const collabPosts = [...collabMap.values()].sort((a, b) => b.$createdAt.localeCompare(a.$createdAt)).slice(0, 3);
  const collabAuthors = await getUsersByIds(collabPosts.map((p) => p.author_id));
  const announcement = await getWelcomeAnnouncement().catch(() => null);
  // Welcome modal: anyone who hasn't posted yet (new joiners AND pre-existing lurkers), once per user.
  const isNewMember = !!viewer && (viewer.post_count ?? 0) === 0;

  const mk = (f: string, s: string) => `/?filter=${f}&sort=${s}`;
  const segCls = (active: boolean) =>
    `px-3 py-1 rounded-md text-[14px] leading-[20px] min-h-[32px] inline-flex items-center transition-colors duration-state ${active ? "text-tx-strong font-medium" : "text-tx-body hover:text-tx-primary"}`;
  const segStyle = (active: boolean) => (active ? { background: "var(--segment-active)" } : undefined);
  const hasMore = items.length === limit;
  const rowProps = { isLoggedIn: !!viewer, viewerId: viewer?.$id ?? null, viewerIsAdmin: viewer?.role === "admin" || !!viewer?.is_founder };
  const viewerRoleByCommunity = new Map(viewerMembershipsRes.rows.map((m) => [m.community_id, m.role ?? "member"] as const));
  const canModeratePost = (p: Posts) =>
    !!viewer && (viewer.role === "admin" || !!viewer.is_founder || (p.community_id ? communities.get(p.community_id)?.created_by === viewer.$id || viewerRoleByCommunity.get(p.community_id) === "admin" : false));

  const composerIconBtn =
    "inline-flex items-center justify-center w-10 h-10 rounded-btn border border-line-input text-tx-meta hover:text-tx-primary hover:border-line-emphasis transition-colors duration-state shrink-0";

  return (
    <div>
      {announcement?.is_active && announcement.body && (
        <WelcomeBanner title={announcement.title ?? ""} body={announcement.body} updatedAt={announcement.$updatedAt} />
      )}

      {/* Composer (signed in) / join strip (signed out) */}
      {viewer ? (
        <Card className="px-3 sm:px-4 py-3.5 flex items-center gap-2 sm:gap-3 overflow-hidden">
          <Link href={`/u/${viewer.username}`} aria-label="Your profile" className="shrink-0"><Avatar username={viewer.username} url={viewer.avatar_url} size={36} /></Link>
          <Link
            href="/submit?type=discussion"
            className="flex-1 min-w-0 min-h-[40px] inline-flex items-center px-3 sm:px-3.5 rounded-btn border border-line-input bg-canvas text-tx-meta text-[14.5px] hover:border-line-emphasis transition-colors duration-state truncate"
          >
            Share what you&apos;re building or ask something...
          </Link>
          <Link href="/submit?type=discussion" aria-label="New text post" className={`hidden sm:inline-flex ${composerIconBtn}`}><Icon name="image" size={17} /></Link>
          <Link href="/submit?type=link" aria-label="New link post" className={`hidden sm:inline-flex ${composerIconBtn}`}><Icon name="link" size={17} /></Link>
          <Link href="/submit?type=project" aria-label="New project" className={`hidden sm:inline-flex ${composerIconBtn} !border-[var(--badge-collab-border)] text-accent`} style={{ background: "var(--badge-collab-bg)" }}><Icon name="cube" size={17} /></Link>
        </Card>
      ) : (
        <Card className="px-4 py-4 flex items-center gap-4 flex-wrap">
          <Ted state="idle" size={52} />
          <div className="flex-1 min-w-[200px]">
            <p className="text-[17px] font-semibold text-tx-strong leading-[24px]">Show your work. Find your team.</p>
            <p className="text-[14px] text-tx-body mt-0.5">Join UsteDev to post, vote and find collaborators on campus.</p>
          </div>
          <Link href="/signup" className="inline-flex items-center bg-accent text-on-accent font-semibold text-[14px] px-5 py-2.5 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state">
            Join UsteDev
          </Link>
        </Card>
      )}

      {/* Sort + filter row */}
      <div className="flex items-center justify-between gap-3 mt-5 mb-3 flex-wrap">
        <div className="inline-flex items-center gap-1 rounded-[9px] border border-line p-[3px]" style={{ background: "var(--segment-bg)" }} role="tablist" aria-label="Sort feed">
          <Link href={mk(filter, "hot")} role="tab" aria-selected={sort === "hot"} className={segCls(sort === "hot")} style={segStyle(sort === "hot")}>Hot</Link>
          <Link href={mk(filter, "new")} role="tab" aria-selected={sort === "new"} className={segCls(sort === "new")} style={segStyle(sort === "new")}>New</Link>
          <Link href={mk(filter, "top")} role="tab" aria-selected={sort === "top"} className={segCls(sort === "top")} style={segStyle(sort === "top")}>Top</Link>
        </div>
        <div className="flex items-center gap-1 sm:gap-3">
          {(["all", "projects", "discussion", "secrets"] as Filter[]).map((f) => (
            <Link key={f} href={mk(f, sort)} className={`min-h-[32px] inline-flex items-center px-1 text-[14px] transition-colors duration-state ${filter === f ? "text-tx-strong font-medium" : "text-tx-meta hover:text-tx-primary"}`}>
              {f === "all" ? "All" : f === "projects" ? "Projects" : f === "discussion" ? "Discussion" : "Secrets"}
            </Link>
          ))}
          <DensityToggle />
        </div>
      </div>

      {/* Feed list — one flat container */}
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
                saved={postSaves.get(item.post.$id) ?? false}
                {...rowProps}
                canPin={canModeratePost(item.post)}
                canModerateCommunity={canModeratePost(item.post)}
              />
            ) : (
              <SecretRow
                key={item.secret.$id}
                secret={item.secret}
                vote={secretVotes.get(item.secret.$id) ?? null}
                attachments={secretAttachments.get(item.secret.$id) ?? []}
                saved={secretSaves.get(item.secret.$id) ?? false}
                authorUsername={viewer && (viewer.$id === item.secret.author_id || viewer.role === "admin") ? secretAuthors.get(item.secret.author_id)?.username ?? null : null}
                {...rowProps}
              />
            ),
          )
        )}
      </Card>

      {items.length > 0 && (
        hasMore ? (
          <div className="py-5 text-center">
            <Link href={`/?filter=${filter}&sort=${sort}&page=${page + 1}`} className="inline-flex items-center min-h-[44px] px-3 text-accent text-[14px] font-medium hover:brightness-110">Load more</Link>
          </div>
        ) : (
          <div className="py-10 flex flex-col items-center gap-3">
            <Ted state="idle" size={52} />
            <p className="text-[14px] text-tx-meta">You&apos;re all caught up</p>
          </div>
        )
      )}

      {collabPosts.length > 0 && (
        <Card className="p-4 mt-2">
          <h2 className="font-semibold text-tx-strong text-[14px] mb-2">Looking for collaborators</h2>
          {collabPosts.map((p) => (
            <Link key={p.$id} href={`/post/${p.$id}`} className="block py-2.5 border-b border-line last:border-0 group">
              <span className="block text-tx-primary font-medium text-[14px] leading-[20px] group-hover:text-accent transition-colors duration-state line-clamp-2">{p.title}</span>
              <span className="block text-[13px] text-tx-meta mt-0.5 truncate">
                {!isBlankValue(p.looking_for) ? p.looking_for : (p.tech_stack ?? []).join(" · ") || `by @${collabAuthors.get(p.author_id)?.username ?? "someone"}`}
              </span>
            </Link>
          ))}
          <Link href="/collab" className="inline-flex items-center min-h-[44px] text-[13.5px] text-accent hover:brightness-110 transition duration-state">See all on the collab board</Link>
        </Card>
      )}

      <FeedPostFab isLoggedIn={!!viewer} />
      <WelcomeModal show={isNewMember} username={viewer?.username ?? ""} userId={viewer?.$id ?? ""} message={announcement?.is_active ? announcement.body ?? null : null} />

      <RailSlot>
        <Card className="p-4">
          <h2 className="font-semibold text-tx-strong text-[14px] mb-2.5">About UsteDev</h2>
          <p className="text-[14px] leading-[21px] text-tx-body mb-3.5">Built by student devs, open to every USTED student — show your work, find teammates, and say what the group chat won&apos;t.</p>
          <p className="text-[11px] leading-[16px] text-tx-meta mb-3.5">
            UsteDev is an independent community built by students at USTED. Founded by Kingenious with fellow student developers. Not affiliated with USTED/AAMUSTED.
          </p>
          <Link href={viewer ? "/communities" : "/signup"} className="w-full inline-flex items-center justify-center bg-accent text-on-accent font-semibold text-[14px] px-4 py-2.5 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state">
            Start a community
          </Link>
        </Card>
        <p className="text-[13px] text-tx-meta px-1">What you can&apos;t say in the group chat. Be honest, not cruel.</p>
      </RailSlot>
    </div>
  );
}
