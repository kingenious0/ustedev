/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import {
  getUserByUsername, listPosts, getCommunitiesByIds, listMemberships,
  findFollow, getVotesFor, listCommentsByAuthorPaged, getPost, listAttachmentsFor, getSavesFor, listUserHidden, getPostViewsDailyForPosts,
  getProfileViewsCount, listActivitySince, countCollabRequests, listUserProjects, listUserSaves, getCommunityById,
} from "@/server/repos";
import { tables } from "@/server/appwrite";
import { VotePill } from "@/components/VotePill";
import { ShareButton } from "@/components/ShareButton";
import { RowMenu } from "@/components/RowActions";
import { CommentSaveButton } from "@/components/Comments";
import { Icon } from "@/components/icons";
import { chipLinkCls, chipStyle } from "@/components/ui";
import { resolveItems } from "@/server/resolve-items";
import { PostRow, ProjectRow, SecretRow } from "@/components/PostCard";
import { UnhideButton, UnsaveButton } from "@/components/SavedItems";
import { RoleBadge, VerifiedBadge, FlairLabel, flairLabel } from "@/components/ui";
import { MentionText } from "@/components/MentionText";
import { ProfilePicture, ViewableImage } from "@/components/ImageViewer";
import { FollowButton } from "@/components/ToggleButtons";
import { SignOutButton } from "@/components/SignOutButton";
import { ProfileEditor, ProfileEditTrigger } from "@/components/ProfileEditor";
import { ActivityHeatmap } from "@/components/ActivityHeatmap";
import { ProfileViewTracker } from "@/components/ViewTracker";
import { EmptyState, Card, Tag, Badge } from "@/components/ui";
import { RailSlot } from "@/components/RailSlot";
import { timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

type TabKey = "posts" | "projects" | "comments" | "saved" | "insights" | "hidden";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  return { title: `@${username}` };
}

function Achievements({ user, hasLiveDemo = false, doneTasks = 0 }: { user: { shipped_count?: number; follower_count?: number; post_count?: number; upvotes_received?: number; comments_count?: number }; hasLiveDemo?: boolean; doneTasks?: number }) {
  const earned: { title: string; caption: string }[] = [];
  if ((user.shipped_count ?? 0) >= 5) earned.push({ title: "Serial shipper", caption: "5+ projects shipped" });
  else if ((user.shipped_count ?? 0) > 0) earned.push({ title: "First ship", caption: "Shipped a project" });
  if (hasLiveDemo) earned.push({ title: "Live demo", caption: "A project with a working live URL" });
  if (doneTasks >= 1) earned.push({ title: "Helper", caption: "Finished a collab task" });
  else if ((user.comments_count ?? 0) >= 10) earned.push({ title: "Helper", caption: "10+ comments helping out" });
  if ((user.follower_count ?? 0) >= 10) earned.push({ title: "Good company", caption: "10+ followers" });
  if ((user.post_count ?? 0) >= 10) earned.push({ title: "Prolific", caption: "10+ posts" });
  if ((user.upvotes_received ?? 0) >= 25) earned.push({ title: "Well received", caption: "25+ upvotes earned" });
  const shown = earned.slice(0, 4);
  return (
    <Card className="p-4">
      <h2 className="font-semibold text-tx-strong text-[14px] mb-3">Achievements</h2>
      {shown.length === 0 ? (
        <p className="text-[13.5px] text-tx-meta">Nothing yet. Ship something to earn the first badge.</p>
      ) : (
        <div className="flex flex-col gap-2.5">
          {shown.map((a) => (
            <div key={a.title} className="flex items-center gap-2.5">
              <span aria-hidden="true" className="w-8 h-8 rounded-btn bg-raised border border-line inline-flex items-center justify-center text-accent shrink-0">
                <Icon name="shield" size={15} />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-tx-primary leading-[18px]">{a.title}</p>
                <p className="text-[11.5px] text-tx-meta leading-[16px]">{a.caption}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export default async function ProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ tab?: string; coff?: string; range?: string }>;
}) {
  const [{ username }, sp] = await Promise.all([params, searchParams]);
  const user = await getUserByUsername(username);
  if (!user) notFound();
  const viewer = await getCurrentUser();
  const isSelf = viewer?.$id === user.$id;

  let tab: TabKey = "posts";
  if (sp.tab === "projects" || sp.tab === "comments") tab = sp.tab;
  else if (sp.tab === "saved" && isSelf) tab = "saved";
  else if (sp.tab === "insights" && isSelf) tab = "insights";
  else if (sp.tab === "hidden" && isSelf) tab = "hidden";

  const coff = Math.max(0, parseInt(sp.coff ?? "0", 10) || 0);
  const range = sp.range === "7" ? 7 : 28;
  const following = viewer && !isSelf ? await findFollow(viewer.$id, user.$id) : null;

  const [allPostsRes, projectsRes, membershipsRes, commentsRes, seekingRes, pinProjectsRes] = await Promise.all([
    listPosts({ authorId: user.$id, limit: 30 }),
    listPosts({ authorId: user.$id, type: "project", limit: 30 }),
    listMemberships(user.$id),
    tab === "comments" ? listCommentsByAuthorPaged(user.$id, 20, coff) : Promise.resolve({ rows: [] as Awaited<ReturnType<typeof listCommentsByAuthorPaged>>["rows"], total: 0 }),
    listPosts({ authorId: user.$id, collabIntent: "seeking_team", limit: 1 }),
    isSelf ? listUserProjects(user.$id) : Promise.resolve({ rows: [] as Awaited<ReturnType<typeof listUserProjects>>["rows"], total: 0 }),
  ]);
  const communities = await getCommunitiesByIds(membershipsRes.rows.map((m) => m.community_id));

  // Pinned project + activity heatmap live on the Posts tab; saved items on the self-only Saved tab.
  const [pinnedPost, activity, savedResolved] = await Promise.all([
    tab === "posts" && user.pinned_post_id ? getPost(user.pinned_post_id) : Promise.resolve(null),
    tab === "posts" ? listActivitySince(user.$id, new Date(Date.now() - 18 * 7 * 86400000).toISOString()) : Promise.resolve([] as string[]),
    tab === "saved" && isSelf ? listUserSaves(user.$id).then((r) => resolveItems(r.rows, viewer)) : Promise.resolve(null),
  ]);
  const pinned = pinnedPost && !pinnedPost.is_removed ? pinnedPost : null;
  const pinnedCommunity = pinned?.community_id ? await getCommunityById(pinned.community_id) : null;

  const visiblePosts = tab === "projects" ? projectsRes.rows : tab === "posts" ? allPostsRes.rows : [];
  const enrichPosts = pinned ? [pinned, ...visiblePosts] : visiblePosts;
  const [votes, attachments, saves] = await Promise.all([
    getVotesFor(viewer?.$id ?? null, "post", enrichPosts.map((p) => p.$id)),
    listAttachmentsFor("post", enrichPosts.map((p) => p.$id)),
    getSavesFor(viewer?.$id ?? null, "post", enrichPosts.map((p) => p.$id)),
  ]);

  // Resolve Comments tab items (post comments only — secrets never appear on profiles)
  const resolvedComments = tab === "comments" ? await (async () => {
    const posts = await Promise.all(commentsRes.rows.map((c) => getPost(c.target_id).catch(() => null)));
    const livePosts = posts.filter((p) => p && !p.is_removed) as NonNullable<typeof posts[number]>[];
    const postById = new Map(livePosts.map((p) => [p.$id, p]));
    const [postCommunities, commentVotes, commentSaves, postSaves] = await Promise.all([
      getCommunitiesByIds(livePosts.map((p) => p.community_id ?? "")),
      getVotesFor(viewer?.$id ?? null, "comment", commentsRes.rows.map((c) => c.$id)),
      getSavesFor(viewer?.$id ?? null, "comment", commentsRes.rows.map((c) => c.$id)),
      getSavesFor(viewer?.$id ?? null, "post", livePosts.map((p) => p.$id)),
    ]);
    return commentsRes.rows
      .map((c) => ({ comment: c, post: postById.get(c.target_id) ?? null, community: postById.get(c.target_id)?.community_id ? postCommunities.get(postById.get(c.target_id)!.community_id!) ?? null : null, vote: commentVotes.get(c.$id) ?? null, saved: commentSaves.get(c.$id) ?? false, postSaved: postSaves.get(c.target_id) ?? false }))
      .filter((i) => i.post !== null);
  })() : [];

  const hiddenResolved = tab === "hidden" && isSelf ? await resolveItems((await listUserHidden(user.$id)).rows, viewer) : null;

  // Insights (owner only): post views from post_views_daily, profile views, repo clicks, collab asks.
  const insights = tab === "insights" && isSelf ? await (async () => {
    const ownPosts = (await listPosts({ authorId: user.$id, limit: 100 })).rows;
    const ownIds = new Set(ownPosts.map((p) => p.$id));
    const startDay = new Date(Date.now() - (range - 1) * 86400000).toISOString().slice(0, 10);
    const startIso = new Date(Date.now() - range * 86400000).toISOString();
    const profileStartDay = new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10);
    const [dailyRes, votesRes, commentsRes2, savesRangeRes, savesAllRes, profileViews, collabAsks] = await Promise.all([
      getPostViewsDailyForPosts([...ownIds], startDay),
      tables.votes.list({ queries: (q: any) => [q.equal("target_type", "post"), q.greaterThanEqual("$createdAt", startIso), q.limit(500)] }),
      tables.comments.list({ queries: (q: any) => [q.equal("target_type", "post"), q.equal("is_removed", false), q.greaterThanEqual("$createdAt", startIso), q.limit(500)] }),
      tables.saves.list({ queries: (q: any) => [q.equal("target_type", "post"), q.greaterThanEqual("$createdAt", startIso), q.limit(500)] }),
      tables.saves.list({ queries: (q: any) => [q.equal("target_type", "post"), q.limit(500)] }),
      getProfileViewsCount(user.$id, profileStartDay),
      countCollabRequests(user.$id),
    ]);
    const viewsByPostRange = new Map<string, number>();
    const viewsByDay = new Map<string, number>();
    for (const r of dailyRes.rows) {
      viewsByPostRange.set(r.post_id, (viewsByPostRange.get(r.post_id) ?? 0) + (r.count ?? 0));
      viewsByDay.set(r.day, (viewsByDay.get(r.day) ?? 0) + (r.count ?? 0));
    }
    const savesByPostAll = new Map<string, number>();
    for (const s of savesAllRes.rows) {
      if (ownIds.has(s.target_id)) savesByPostAll.set(s.target_id, (savesByPostAll.get(s.target_id) ?? 0) + 1);
    }
    const perPost = ownPosts
      .map((p) => ({
        post: p,
        views: viewsByPostRange.get(p.$id) ?? 0,
        upvotes: p.upvotes ?? 0,
        comments: p.comment_count ?? 0,
        saves: savesByPostAll.get(p.$id) ?? 0,
      }))
      .sort((a, b) => b.views - a.views);
    const totalViews = [...viewsByPostRange.values()].reduce((a, b) => a + b, 0);
    const repoClicks = ownPosts.reduce((a, p) => a + (p.repo_clicks ?? 0), 0);
    const upvotesRange = (votesRes.rows as { target_id: string; value?: number }[]).filter((v) => ownIds.has(v.target_id)).reduce((a, v) => a + (v.value ?? 0), 0);
    const commentsRange = (commentsRes2.rows as { target_id: string }[]).filter((c) => ownIds.has(c.target_id)).length;
    const savesRange = (savesRangeRes.rows as { target_id: string }[]).filter((s) => ownIds.has(s.target_id)).length;
    const days: { day: string; label: string; views: number }[] = [];
    for (let i = range - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      days.push({ day: key, label: d.toLocaleDateString("en-US", { weekday: "narrow", timeZone: "UTC" }), views: viewsByDay.get(key) ?? 0 });
    }
    return { totalViews, upvotesRange, commentsRange, savesRange, perPost, days, profileViews, repoClicks, collabAsks };
  })() : null;

  const doneTasksRes = await tables.collabTasks.list({
    queries: (q: any) => [q.equal("claimed_by", user.$id), q.equal("status", "done"), q.limit(1)],
  }).catch(() => ({ total: 0 }));
  const seeking = seekingRes.rows[0];
  const lookingFor = user.looking_for || seeking?.looking_for || "";
  const displayName = user.display_name || user.username;
  const stats = [
    { label: "Projects shipped", value: user.shipped_count ?? 0 },
    { label: "Posts", value: user.post_count ?? 0 },
    { label: "Comments", value: user.comments_count ?? 0 },
    { label: "Upvotes received", value: user.upvotes_received ?? 0 },
    { label: "Followers", value: user.follower_count ?? 0 },
  ];

  const tabLink = (key: TabKey, label: string, icon?: "lock") => (
    <Link
      key={key}
      href={`/u/${user.username}?tab=${key}`}
      aria-pressed={tab === key}
      className={`inline-flex items-center gap-1.5 pb-3 -mb-px border-b-2 font-medium transition-colors duration-state ${
        tab === key ? "text-tx-strong border-accent" : "text-tx-meta hover:text-tx-body border-transparent"
      }`}
    >
      {icon === "lock" && <Icon name="lock" size={12} />}
      {label}
    </Link>
  );

  return (
    <div>
      {viewer?.$id !== user.$id && <ProfileViewTracker profileUserId={user.$id} />}

      <Card className="overflow-hidden">
        {/* Cover banner */}
        <div className="h-28 sm:h-40 bg-inset border-b border-line relative overflow-hidden">
          {user.banner_url ? (
            <ViewableImage src={user.banner_url} alt={`${displayName}'s cover banner`} caption={`@${user.username}`} label="View cover banner full screen" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="font-mono text-[11px] tracking-wide text-tx-meta">{isSelf ? "Add a cover banner" : ""}</span>
            </div>
          )}
          {isSelf && (
            <ProfileEditTrigger className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 px-2.5 min-h-[30px] rounded-btn border border-line-input bg-surface/90 text-[12px] text-tx-body hover:text-tx-primary transition-colors duration-state">
              <Icon name="image" size={12} /> Change banner
            </ProfileEditTrigger>
          )}
        </div>

        <div className="px-4 sm:px-5 pb-4">
          <div className="flex items-end justify-between gap-4 -mt-8 sm:-mt-10 mb-3.5 relative z-10">
            <span className="rounded-full border-4 border-surface inline-block shrink-0">
              <ProfilePicture username={user.username} url={user.avatar_url} size={64} fontSize={24} />
            </span>
            <div className="flex items-center gap-2 pt-9 sm:pt-12 flex-wrap justify-end">
              {viewer && !isSelf && <FollowButton followeeId={user.$id} initialFollowing={!!following} />}
              {!viewer && <Link href="/login" className="inline-flex items-center bg-accent text-on-accent font-semibold text-[14px] px-4 rounded-btn min-h-[40px] hover:brightness-110 transition duration-state">Follow</Link>}
              {isSelf && (
                <>
                  <ProfileEditor
                    initial={{
                      displayName: user.display_name ?? "",
                      bio: user.bio ?? "",
                      skills: user.skills ?? [],
                      isOpen: !!user.is_open_to_collab,
                      lookingFor: user.looking_for ?? "",
                      github: user.github_username ?? "",
                      portfolio: user.portfolio_url ?? "",
                      pinnedPostId: user.pinned_post_id ?? "",
                      avatarUrl: user.avatar_url ?? "",
                      bannerUrl: user.banner_url ?? "",
                      flairLevel: user.flair_level ?? "",
                      flairDept: user.flair_dept ?? "",
                    }}
                    projects={pinProjectsRes.rows.map((p) => ({ $id: p.$id, title: p.title }))}
                  />
                  <SignOutButton />
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.01em] text-tx-strong leading-[28px]">{displayName}</h1>
            <RoleBadge isFounder={user.is_founder} isAdmin={user.role === "admin"} />
            {user.is_usted_verified && <VerifiedBadge />}
            {viewer?.role === "admin" && user.is_bot && <Badge variant="neutral">BOT</Badge>}
          </div>
          <p className="font-mono text-[12px] text-tx-meta mt-1">
            @{user.username}
            {flairLabel(user.flair_level, user.flair_dept) && <> · <FlairLabel level={user.flair_level} dept={user.flair_dept} /></>}
            {" · Joined "}{new Date(user.$createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </p>
          {user.bio && (
            <p className="text-[13.5px] sm:text-[14px] leading-[1.6] text-tx-body mt-3 max-w-[60ch]"><MentionText text={user.bio} /></p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {user.is_open_to_collab && (
              <Badge variant="collab">
                ● Open to collaborate{lookingFor ? <span className="font-normal">· {lookingFor}</span> : null}
              </Badge>
            )}
            {user.github_username && (
              <a href={`https://github.com/${user.github_username}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-2.5 min-h-[28px] rounded-badge bg-raised border border-line font-mono text-[11.5px] text-tx-body hover:text-tx-primary transition-colors duration-state">
                github.com/{user.github_username}
              </a>
            )}
            {user.portfolio_url && (
              <a href={user.portfolio_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-2.5 min-h-[28px] rounded-badge bg-raised border border-line text-[11.5px] text-tx-body hover:text-tx-primary transition-colors duration-state">
                <Icon name="link" size={11} /> Portfolio
              </a>
            )}
          </div>

          {/* Stats */}
          <div className="mt-5 pt-4 border-t border-line grid grid-cols-2 sm:grid-cols-5 gap-y-3 gap-x-3 tabular-nums">
            {stats.map((s) => (
              <div key={s.label}>
                <div className="text-[17px] sm:text-[18px] font-semibold text-tx-strong leading-[22px]">{s.value.toLocaleString("en-US")}</div>
                <div className="text-[11px] text-tx-meta mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="mt-4 border-b border-line flex items-center gap-5 sm:gap-6 text-[13px] px-1 overflow-x-auto whitespace-nowrap" role="tablist" aria-label="Profile sections">
        {tabLink("posts", "Posts")}
        {tabLink("projects", "Projects")}
        {tabLink("comments", "Comments")}
        {isSelf && tabLink("saved", "Saved")}
        {isSelf && tabLink("insights", "Insights", "lock")}
      </div>

      <div className="mt-4 flex flex-col gap-4">
        {tab === "hidden" && isSelf && (
          <Link href={`/u/${user.username}?tab=saved`} className="inline-flex items-center gap-1.5 text-[13px] text-tx-meta hover:text-tx-primary w-fit min-h-[32px]">
            ← Back to saved
          </Link>
        )}

        {tab === "posts" && (
          <>
            {pinned && (
              <Card className="overflow-hidden">
                <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-line bg-inset">
                  <span className="font-mono text-[11px] uppercase tracking-wide text-accent">★ Pinned project</span>
                  {isSelf && <ProfileEditTrigger className="text-[12.5px] text-tx-meta hover:text-tx-primary min-h-[28px] px-1 transition-colors duration-state">Change</ProfileEditTrigger>}
                </div>
                <ProjectRow
                  post={pinned}
                  author={user}
                  community={pinnedCommunity}
                  vote={votes.get(pinned.$id) ?? null}
                  attachments={attachments.get(pinned.$id) ?? []}
                  saved={saves.get(pinned.$id) ?? false}
                  isLoggedIn={!!viewer}
                  viewerId={viewer?.$id ?? null}
                />
              </Card>
            )}

            <Card className="p-4">
              <ActivityHeatmap timestamps={activity} />
            </Card>
          </>
        )}

        {tab === "insights" && insights ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h2 className="font-semibold text-tx-strong text-[15px]">Private profile insights</h2>
                <p className="font-mono text-[11px] text-tx-meta mt-0.5">Only you can see this · Post metrics last {range} days, profile metrics last 30 days</p>
              </div>
              <span className="flex items-center gap-2">
                <Link href={`/u/${user.username}?tab=insights&range=7`} aria-pressed={range === 7} className={chipLinkCls(range === 7)} style={chipStyle(range === 7)}>7 days</Link>
                <Link href={`/u/${user.username}?tab=insights&range=28`} aria-pressed={range === 28} className={chipLinkCls(range === 28)} style={chipStyle(range === 28)}>28 days</Link>
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Profile views", value: insights.profileViews },
                { label: "Repo clicks", value: insights.repoClicks, accent: true },
                { label: "Collab inquiries", value: insights.collabAsks },
              ].map((s) => (
                <Card key={s.label} className="p-3">
                  <p className={`font-mono text-[18px] leading-[24px] font-medium ${s.accent ? "text-accent" : "text-tx-strong"}`}>{s.value.toLocaleString("en-US")}</p>
                  <p className="text-[11px] text-tx-meta mt-0.5">{s.label}</p>
                </Card>
              ))}
            </div>

            {insights.totalViews === 0 ? (
              <EmptyState mascot="idle" title="No post insights yet" body="Views on your posts will show up here once people start reading them." />
            ) : (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    { label: "post views", value: insights.totalViews },
                    { label: "upvotes", value: insights.upvotesRange },
                    { label: "comments", value: insights.commentsRange },
                    { label: "saves", value: insights.savesRange },
                  ].map((s) => (
                    <Card key={s.label} className="p-3.5">
                      <p className="font-mono text-[22px] leading-[28px] font-medium text-tx-strong">{s.value.toLocaleString("en-US")}</p>
                      <p className="text-[12.5px] text-tx-meta mt-0.5">{s.label}</p>
                    </Card>
                  ))}
                </div>

                <Card className="p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-semibold text-tx-strong text-[15px]">Views per day</h3>
                    <span className="font-mono text-[11px] text-tx-meta">Only you</span>
                  </div>
                  <div className="flex items-end gap-[3px] h-36 mt-4" role="img" aria-label={`Views per day over the last ${range} days, ${insights.totalViews} total`}>
                    {insights.days.map((d) => {
                      const max = Math.max(1, ...insights.days.map((x) => x.views));
                      const isMax = d.views === max && d.views > 0;
                      return (
                        <div key={d.day} className="flex-1 flex flex-col items-center gap-1.5 min-w-0 h-full justify-end">
                          <div className="w-full rounded-t-[3px]" style={{ height: `${Math.max(6, (d.views / max) * 100)}%`, background: isMax ? "var(--accent)" : "var(--segment-active)" }} title={`${d.day}: ${d.views} views`} />
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex gap-[3px] mt-1.5">
                    {insights.days.map((d) => (
                      <span key={d.day} className="flex-1 text-center font-mono text-[10px] text-tx-meta truncate">{d.label}</span>
                    ))}
                  </div>
                </Card>

                <div>
                  <h3 className="text-[13.5px] text-tx-meta mb-2.5">Your posts, by views</h3>
                  <Card className="overflow-hidden divide-y divide-line">
                    {insights.perPost.map((row) => (
                      <div key={row.post.$id} className="px-4 py-3.5 hover:bg-row-hover transition-colors duration-state">
                        <Link href={`/post/${row.post.$id}`} className="block font-medium text-tx-primary text-[15px] leading-[21px] hover:text-accent transition-colors duration-state line-clamp-2">
                          {row.post.title}
                        </Link>
                        <div className="grid grid-cols-4 gap-3 mt-2.5 max-w-[460px]">
                          {[
                            { label: "views", value: row.views },
                            { label: "upvotes", value: row.upvotes },
                            { label: "comments", value: row.comments },
                            { label: "saves", value: row.saves },
                          ].map((s) => (
                            <div key={s.label}>
                              <p className="font-mono text-[15px] leading-[20px] text-tx-strong">{s.value.toLocaleString("en-US")}</p>
                              <p className="text-[11.5px] text-tx-meta">{s.label}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </Card>
                </div>
              </>
            )}
          </div>
        ) : tab === "saved" && savedResolved ? (
          savedResolved.postItems.length === 0 && savedResolved.secretItems.length === 0 && savedResolved.commentItems.length === 0 ? (
            <EmptyState title="Nothing saved yet" body="Tap Save on any post, secret or comment and it will wait for you here." />
          ) : (
            <div className="flex flex-col gap-6">
              {savedResolved.postItems.length > 0 && (
                <section>
                  <h2 className="font-semibold text-tx-strong text-[15px] mb-3">Saved posts</h2>
                  <Card className="overflow-hidden">{savedResolved.postItems.map((item) => <PostRow key={item.post.$id} {...item} />)}</Card>
                </section>
              )}
              {savedResolved.secretItems.length > 0 && (
                <section>
                  <h2 className="font-semibold text-tx-strong text-[15px] mb-3">Saved secrets</h2>
                  <Card className="overflow-hidden">{savedResolved.secretItems.map((item) => <SecretRow key={item.secret.$id} {...item} />)}</Card>
                </section>
              )}
              {savedResolved.commentItems.length > 0 && (
                <section>
                  <h2 className="font-semibold text-tx-strong text-[15px] mb-3">Saved comments</h2>
                  <Card className="overflow-hidden divide-y divide-line">
                    {savedResolved.commentItems.map((c) => (
                      <div key={c.commentId} className="px-4 py-3.5 flex items-start gap-3 hover:bg-row-hover transition-colors duration-state">
                        <div className="flex-1 min-w-0">
                          <p className="font-mono text-[12px] text-tx-meta">{c.isAnonymous ? "Anon" : `@${c.authorUsername}`} · {timeAgo(c.createdAt)} · {c.contextLabel}</p>
                          <Link href={c.href} className="block text-[14.5px] leading-[22px] text-tx-reading whitespace-pre-wrap line-clamp-3 mt-1 hover:text-tx-primary transition-colors duration-state">{c.body}</Link>
                        </div>
                        <UnsaveButton targetType="comment" targetId={c.commentId} />
                      </div>
                    ))}
                  </Card>
                </section>
              )}
            </div>
          )
        ) : tab === "hidden" && hiddenResolved ? (
          hiddenResolved.postItems.length === 0 && hiddenResolved.secretItems.length === 0 && hiddenResolved.commentItems.length === 0 ? (
            <EmptyState title="Nothing hidden" body="Posts, secrets and comments you hit Hide on will wait here. Unhide anything and it comes back to your feed." />
          ) : (
            <div className="flex flex-col gap-6">
              {hiddenResolved.postItems.length > 0 && (
                <section>
                  <h2 className="font-semibold text-tx-strong text-[15px] mb-3">Hidden posts</h2>
                  <Card className="overflow-hidden">
                    {hiddenResolved.postItems.map((item) => (
                      <div key={item.post.$id}>
                        <PostRow {...item} />
                        <div className="flex items-center justify-between px-[18px] py-2 border-b border-line last:border-0 bg-inset">
                          <span className="font-mono text-[12px] text-tx-meta">Hidden from your feed</span>
                          <UnhideButton targetType="post" targetId={item.post.$id} />
                        </div>
                      </div>
                    ))}
                  </Card>
                </section>
              )}
              {hiddenResolved.secretItems.length > 0 && (
                <section>
                  <h2 className="font-semibold text-tx-strong text-[15px] mb-3">Hidden secrets</h2>
                  <Card className="overflow-hidden">
                    {hiddenResolved.secretItems.map((item) => (
                      <div key={item.secret.$id}>
                        <SecretRow {...item} />
                        <div className="flex items-center justify-between px-[18px] py-2 border-b border-line last:border-0 bg-inset">
                          <span className="font-mono text-[12px] text-tx-meta">Hidden from your feed</span>
                          <UnhideButton targetType="secret" targetId={item.secret.$id} />
                        </div>
                      </div>
                    ))}
                  </Card>
                </section>
              )}
              {hiddenResolved.commentItems.length > 0 && (
                <section>
                  <h2 className="font-semibold text-tx-strong text-[15px] mb-3">Hidden comments</h2>
                  <Card className="overflow-hidden divide-y divide-line">
                    {hiddenResolved.commentItems.map((c) => (
                      <div key={c.commentId} className="px-4 py-3.5 flex items-start gap-3 hover:bg-row-hover transition-colors duration-state">
                        <div className="flex-1 min-w-0">
                          <p className="font-mono text-[12px] text-tx-meta">{c.isAnonymous ? "Anon" : `@${c.authorUsername}`} · {timeAgo(c.createdAt)} · {c.contextLabel}</p>
                          <Link href={c.href} className="block text-[14.5px] leading-[22px] text-tx-reading whitespace-pre-wrap line-clamp-3 mt-1 hover:text-tx-primary transition-colors duration-state">{c.body}</Link>
                        </div>
                        <UnhideButton targetType="comment" targetId={c.commentId} />
                      </div>
                    ))}
                  </Card>
                </section>
              )}
            </div>
          )
        ) : tab === "comments" ? (
          <div>
            <Card className="overflow-hidden divide-y divide-line">
              {resolvedComments.length === 0 ? (
                <EmptyState mascot="idle" title="No comments yet" body={isSelf ? "Join a discussion and your comments will show up here." : undefined} />
              ) : (
                resolvedComments.map((item) => {
                  const c = item.comment;
                  const p = item.post!;
                  const cHref = `/post/${p.$id}/comment/${c.$id}`;
                  return (
                    <div key={c.$id} className="px-4 py-3.5 hover:bg-row-hover transition-colors duration-state">
                      <div className="flex items-center gap-2 min-w-0 text-[13px] text-tx-meta">
                        {item.community && (
                          <>
                            <span aria-hidden="true" className="w-5 h-5 rounded-[5px] inline-block shrink-0" style={{ background: item.community.color || "#7cb4ff" }} />
                            <Link href={`/c/${item.community.slug}`} className="font-medium text-tx-primary hover:text-accent transition-colors duration-state shrink-0">c/{item.community.slug}</Link>
                            <span aria-hidden="true" className="shrink-0">·</span>
                          </>
                        )}
                        <Link href={`/post/${p.$id}`} className="truncate hover:text-accent transition-colors duration-state">{p.title}</Link>
                        <span className="ml-auto shrink-0 -mr-1">
                          <RowMenu targetType="post" targetId={p.$id} targetHref={`/post/${p.$id}`} isAuthor={!!viewer && viewer.$id === p.author_id} isLoggedIn={!!viewer} initialSaved={item.postSaved} canEdit={!!viewer && viewer.$id === p.author_id} />
                        </span>
                      </div>
                      <p className="mt-2 text-[13px] text-tx-meta">
                        <span className="font-semibold text-tx-primary">{user.username}</span> commented {timeAgo(c.$createdAt)} ago
                      </p>
                      <Link href={cHref} className="block mt-1">
                        <span className="block text-[14.5px] leading-[22px] text-tx-reading whitespace-pre-wrap line-clamp-4"><MentionText text={c.body} /></span>
                      </Link>
                      {c.body.length > 180 && (
                        <Link href={cHref} className="inline-flex items-center min-h-[32px] text-[13px] text-accent hover:brightness-110 transition duration-state">Read more</Link>
                      )}
                      <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                        <VotePill targetType="comment" targetId={c.$id} score={c.score ?? 0} vote={item.vote} layout="horizontal" />
                        <Link href={`${cHref}?reply=1`} className="inline-flex items-center h-8 px-2.5 rounded-btn text-[13px] text-tx-meta hover:text-tx-primary hover:bg-raised transition-colors duration-state">Reply</Link>
                        <ShareButton href={cHref} />
                        <CommentSaveButton commentId={c.$id} initialSaved={item.saved} isLoggedIn={!!viewer} withLabel />
                      </div>
                    </div>
                  );
                })
              )}
            </Card>
            {commentsRes.total > coff + 20 && (
              <div className="py-4 text-center">
                <Link href={`/u/${user.username}?tab=comments&coff=${coff + 20}`} className="inline-flex items-center min-h-[44px] px-3 text-accent text-[14px] font-medium hover:brightness-110">Load more</Link>
              </div>
            )}
          </div>
        ) : (
          <Card className="overflow-hidden">
            {visiblePosts.length === 0 ? (
              <EmptyState title={tab === "projects" ? "No projects yet." : "No posts yet."} body={isSelf ? "Ship something, then post it." : undefined} />
            ) : (
              visiblePosts.map((p) =>
                p.type === "project" ? (
                  <ProjectRow key={p.$id} post={p} author={user} community={p.community_id ? communities.get(p.community_id) ?? null : null} vote={votes.get(p.$id) ?? null} attachments={attachments.get(p.$id) ?? []} saved={saves.get(p.$id) ?? false} isLoggedIn={!!viewer} viewerId={viewer?.$id ?? null} />
                ) : (
                  <PostRow key={p.$id} post={p} author={user} community={p.community_id ? communities.get(p.community_id) ?? null : null} vote={votes.get(p.$id) ?? null} attachments={attachments.get(p.$id) ?? []} saved={saves.get(p.$id) ?? false} isLoggedIn={!!viewer} viewerId={viewer?.$id ?? null} />
                ),
              )
            )}
          </Card>
        )}
      </div>

      <RailSlot>
        {(user.is_open_to_collab || lookingFor) && (
          <Card className="p-4">
            <h2 className="font-semibold text-tx-strong text-[14px] mb-3">Looking for</h2>
            <p className="text-[14px] leading-[21px] text-tx-body">
              {lookingFor || "Open to collaborate — check the projects for what needs a second pair of hands."}
            </p>
            {seeking && (
              <Link href={`/post/${seeking.$id}`} className="mt-3 inline-flex items-center text-[13.5px] text-accent min-h-[44px] hover:brightness-110">See the post →</Link>
            )}
          </Card>
        )}
        <Card className="p-4">
          <h2 className="font-semibold text-tx-strong text-[14px] mb-3">Stack</h2>
          {user.skills && user.skills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">{user.skills.map((s) => <Tag key={s}>{s}</Tag>)}</div>
          ) : (
            <p className="text-[13.5px] text-tx-meta">No skills listed yet.</p>
          )}
        </Card>
        <Achievements user={user} hasLiveDemo={projectsRes.rows.some((p) => !!p.live_url)} doneTasks={doneTasksRes.total} />
        <Card className="p-4">
          <h2 className="font-semibold text-tx-strong text-[14px] mb-3">Communities</h2>
          {communities.size > 0 ? (
            <div className="flex flex-col gap-1">
              {[...communities.values()].map((c) => (
                <Link key={c.$id} href={`/c/${c.slug}`} className="text-[14px] text-tx-body hover:text-accent transition-colors duration-state min-h-[36px] inline-flex items-center">c/{c.slug}</Link>
              ))}
            </div>
          ) : (
            <p className="text-[13.5px] text-tx-meta">None joined yet.</p>
          )}
        </Card>
      </RailSlot>
    </div>
  );
}
