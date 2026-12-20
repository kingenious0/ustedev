/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { getCurrentUser } from "@/server/auth";
import { getWelcomeAnnouncement } from "@/server/repos";
import { WelcomeModal } from "@/components/Welcome";
import { FeedList } from "@/components/FeedList";
import { getFeedPage, type FeedFilter, type FeedSort } from "@/server/feed";
import { EmptyState, Card } from "@/components/ui";
import { Avatar } from "@/components/Avatar";
import { RailSlot } from "@/components/RailSlot";
import { FeedPostFab } from "@/components/FeedPostFab";
import { Icon } from "@/components/icons";
import { Ted } from "@/components/Ted";
import { DensityToggle } from "@/components/DensityToggle";
import { isBlankValue } from "@/lib/format";
import { getAppConfig } from "@/server/sealed";
import { BrandLockup } from "@/components/BrandLockup";

export const dynamic = "force-dynamic";

type Filter = "all" | "gist" | "questions" | "polls" | "projects";
type Sort = "hot" | "new" | "top";

export default async function HomePage({ searchParams }: { searchParams: Promise<{ filter?: string; sort?: string; page?: string; view?: string }> }) {
  const sp = await searchParams;
  // Legacy filter values land on the unified feed: discussion/posts → Gist, secrets → All.
  const legacy: Record<string, string> = { discussion: "gist", posts: "gist", secrets: "all" };
  const rawFilter = legacy[sp.filter ?? ""] ?? sp.filter;
  const filter: Filter = (["gist", "questions", "polls", "projects"].includes(rawFilter ?? "") ? rawFilter : "all") as Filter;
  const sort: Sort = sp.sort === "hot" || sp.sort === "top" ? sp.sort : "new";
  const page = Math.max(0, parseInt(sp.page ?? "0", 10) || 0);
  const viewer = await getCurrentUser();

  // First page SSR (shared assembly with /api/feed append pagination).
  const { items, hasMore, following, canFollowView } = await getFeedPage({
    viewer,
    filter: filter as FeedFilter,
    sort: sort as FeedSort,
    page,
    view: sp.view,
  });
  const announcement = await getWelcomeAnnouncement().catch(() => null);
  const campusIntro = await getAppConfig<{ body?: string; active?: boolean }>("campus_intro").catch(() => ({ body: "", active: true }));
  // Welcome modal: anyone who hasn't posted yet (new joiners AND pre-existing lurkers), once per user.
  const isNewMember = !!viewer && (viewer.post_count ?? 0) === 0;

  const mk = (f: string, s: string, keepView = false) => `/?filter=${f}&sort=${s}${keepView && following ? "&view=following" : ""}`;
  const segCls = (active: boolean) =>
    `px-3 py-1 rounded-md text-[14px] leading-[20px] min-h-[32px] inline-flex items-center transition-colors duration-state ${active ? "text-tx-strong font-medium" : "text-tx-body hover:text-tx-primary"}`;
  const segStyle = (active: boolean) => (active ? { background: "var(--segment-active)" } : undefined);

  const composerIconBtn =
    "inline-flex items-center justify-center w-10 h-10 rounded-btn border border-line-input text-tx-meta hover:text-tx-primary hover:border-line-emphasis transition-colors duration-state shrink-0";

  return (
    <div>
      {campusIntro.active !== false && campusIntro.body && (
        <Card className="px-4 py-3.5 mb-4">
          <p className="text-[14.5px] leading-[21px] text-tx-body whitespace-pre-line">{campusIntro.body}</p>
        </Card>
      )}

      {/* Composer (signed in) / join strip (signed out) */}
      {viewer ? (
        <Card className="px-3 sm:px-4 py-3.5 flex items-center gap-2 sm:gap-3 overflow-hidden">
          <Link href={`/u/${viewer.username}`} aria-label="Your profile" className="shrink-0"><Avatar username={viewer.username} url={viewer.avatar_url} size={36} /></Link>
          <Link
            href="/submit?type=post"
            className="flex-1 min-w-0 min-h-[40px] inline-flex items-center px-3 sm:px-3.5 rounded-btn border border-line-input bg-canvas text-tx-meta text-[14.5px] hover:border-line-emphasis transition-colors duration-state truncate"
          >
            What&apos;s the gist? Say it. No name attached.
          </Link>
          <Link href="/submit?type=post" aria-label="New text post" className={`hidden sm:inline-flex ${composerIconBtn}`}><Icon name="image" size={17} /></Link>
          <Link href="/submit?type=poll" aria-label="New poll" className={`hidden sm:inline-flex ${composerIconBtn}`}><Icon name="barChart" size={17} /></Link>
          <Link href="/submit?type=project" aria-label="New project" className={`hidden sm:inline-flex ${composerIconBtn} !border-[var(--badge-collab-border)] text-accent`} style={{ background: "var(--badge-collab-bg)" }}><Icon name="cube" size={17} /></Link>
        </Card>
      ) : (
        <Card className="px-4 py-4 flex items-center gap-4 flex-wrap">
          <Ted state="idle" size={52} />
          <div className="flex-1 min-w-[200px]">
            <BrandLockup width={240} />
            <p className="text-[14px] text-tx-body mt-2">The USTED campus feed. Post anonymously, ask anything, and show what you build.</p>
          </div>
          <Link href="/signup" className="inline-flex items-center bg-accent text-on-accent font-semibold text-[14px] px-5 py-2.5 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state">
            Join UsteDev
          </Link>
        </Card>
      )}

      {/* For you / Following + sort + filter row */}
      <div className="flex items-center justify-between gap-3 mt-5 mb-3 flex-wrap">
        <div className="inline-flex items-center gap-1 rounded-[9px] border border-line p-[3px]" style={{ background: "var(--segment-bg)" }} role="tablist" aria-label="Feed view">
          <Link href={mk(filter, sort)} role="tab" aria-selected={!following} className={segCls(!following)} style={segStyle(!following)}>For you</Link>
          {/* Hidden until the viewer follows someone or joins a community. */}
          {canFollowView && (
            <Link href={`/?filter=${filter}&sort=${sort}&view=following`} role="tab" aria-selected={following} className={segCls(following)} style={segStyle(following)}>Following</Link>
          )}
        </div>
        <div className="flex items-center gap-1 sm:gap-3">
          {(["all", "gist", "questions", "projects"] as Filter[]).map((f) => (
            <Link key={f} href={mk(f, sort, true)} className={`min-h-[32px] inline-flex items-center px-1 text-[14px] transition-colors duration-state ${filter === f ? "text-tx-strong font-medium" : "text-tx-meta hover:text-tx-primary"}`}>
              {f === "all" ? "All" : f === "gist" ? "Gist" : f === "questions" ? "Questions" : "Projects"}
            </Link>
          ))}
          <DensityToggle />
        </div>
      </div>

      {/* Feed list — one flat container, append pagination (no page reload) */}
      <FeedList initialItems={items} initialHasMore={hasMore} filter={filter as FeedFilter} sort={sort as FeedSort} following={following} />

      <FeedPostFab isLoggedIn={!!viewer} />
      <WelcomeModal show={isNewMember} username={viewer?.username ?? ""} userId={viewer?.$id ?? ""} message={announcement?.is_active ? announcement.body ?? null : null} />

      <RailSlot>
        <Card className="p-4">
          <h2 className="font-semibold text-tx-strong text-[14px] mb-2.5">About UsteDev</h2>
          <p className="text-[14px] leading-[21px] text-tx-body mb-3.5">The USTED campus feed. Post anonymously, ask anything, and show what you build.</p>
          <p className="text-[11px] leading-[16px] text-tx-meta mb-3.5">
            UsteDev is an independent, student-led community. Not affiliated with USTED/AAMUSTED.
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
