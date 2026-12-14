/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import {
  getUserByUsername, listPosts, getCommunitiesByIds, listMemberships,
  findFollow, getVotesFor, listCommentsByAuthorPaged, getPost, listAttachmentsFor, getSavesFor, listUserHidden, getPostViewsDailyForPosts,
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
import { UnhideButton } from "@/components/SavedItems";
import { RoleBadge } from "@/components/ui";
import { MentionText } from "@/components/MentionText";
import { Avatar } from "@/components/Avatar";
import { FollowButton } from "@/components/ToggleButtons";
import { SignOutButton } from "@/components/SignOutButton";
import { ProfileEditor } from "@/components/ProfileEditor";
import { EmptyState, Card, Tag, Badge } from "@/components/ui";
import { RailSlot } from "@/components/RailSlot";
import { timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  return { title: `@${username}` };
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
  const tab = sp.tab === "projects" || sp.tab === "comments" || (sp.tab === "hidden" && isSelf) || (sp.tab === "insights" && isSelf) ? sp.tab : "posts";
  const coff = Math.max(0, parseInt(sp.coff ?? "0", 10) || 0);
  const range = sp.range === "7" ? 7 : 28;
  const following = viewer && !isSelf ? await findFollow(viewer.$id, user.$id) : null;

  const [allPostsRes, projectsRes, membershipsRes, commentsRes, seekingRes] = await Promise.all([
    listPosts({ authorId: user.$id, limit: 30 }),
    listPosts({ authorId: user.$id, type: "project", limit: 30 }),
    listMemberships(user.$id),
    tab === "comments" ? listCommentsByAuthorPaged(user.$id, 20, coff) : Promise.resolve({ rows: [] as Awaited<ReturnType<typeof listCommentsByAuthorPaged>>["rows"], total: 0 }),
    listPosts({ authorId: user.$id, collabIntent: "seeking_team", limit: 1 }),
  ]);
  const communities = await getCommunitiesByIds(membershipsRes.rows.map((m) => m.community_id));
  const visiblePosts = tab === "projects" ? projectsRes.rows : tab === "posts" ? allPostsRes.rows : [];
  const [votes, attachments, saves] = await Promise.all([
    getVotesFor(viewer?.$id ?? null, "post", visiblePosts.map((p) => p.$id)),
    listAttachmentsFor("post", visiblePosts.map((p) => p.$id)),
    getSavesFor(viewer?.$id ?? null, "post", visiblePosts.map((p) => p.$id)),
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

  // Insights (owner only): views from post_views_daily, range-scoped activity.
  const insights = tab === "insights" && isSelf ? await (async () => {
    const ownPosts = (await listPosts({ authorId: user.$id, limit: 100 })).rows;
    const ownIds = new Set(ownPosts.map((p) => p.$id));
    const startDay = new Date(Date.now() - (range - 1) * 86400000).toISOString().slice(0, 10);
    const startIso = new Date(Date.now() - range * 86400000).toISOString();
    const [dailyRes, votesRes, commentsRes2, savesRangeRes, savesAllRes] = await Promise.all([
      getPostViewsDailyForPosts([...ownIds], startDay),
            tables.votes.list({ queries: (q: any) => [q.equal("target_type", "post"), q.greaterThanEqual("$createdAt", startIso), q.limit(500)] }),
            tables.comments.list({ queries: (q: any) => [q.equal("target_type", "post"), q.equal("is_removed", false), q.greaterThanEqual("$createdAt", startIso), q.limit(500)] }),
            tables.saves.list({ queries: (q: any) => [q.equal("target_type", "post"), q.greaterThanEqual("$createdAt", startIso), q.limit(500)] }),
            tables.saves.list({ queries: (q: any) => [q.equal("target_type", "post"), q.limit(500)] }),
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
    const upvotesRange = (votesRes.rows as { target_id: string; value?: number }[]).filter((v) => ownIds.has(v.target_id)).reduce((a, v) => a + (v.value ?? 0), 0);
    const commentsRange = (commentsRes2.rows as { target_id: string }[]).filter((c) => ownIds.has(c.target_id)).length;
    const savesRange = (savesRangeRes.rows as { target_id: string }[]).filter((s) => ownIds.has(s.target_id)).length;
    const days: { day: string; label: string; views: number }[] = [];
    for (let i = range - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      days.push({ day: key, label: d.toLocaleDateString("en-US", { weekday: "narrow", timeZone: "UTC" }), views: viewsByDay.get(key) ?? 0 });
    }
    return { totalViews, upvotesRange, commentsRange, savesRange, perPost, days };
  })() : null;

  const seeking = seekingRes.rows[0];
  const tabLink = (key: string, label: string) => (
    <Link
      key={key}
      href={`/u/${user.username}?tab=${key}`}
      aria-pressed={tab === key}
      className={`inline-flex items-center justify-center px-3 py-[5px] rounded-btn border text-[13.5px] leading-[20px] min-h-[36px] transition-colors duration-state ${
        tab === key ? "text-tx-strong" : "text-tx-body hover:text-tx-primary"
      }`}
      style={tab === key ? { background: "var(--segment-active)", borderColor: "var(--border-emphasis)" } : { borderColor: "var(--border-input)", background: "var(--canvas)" }}
    >
      {label}
    </Link>
  );

  return (
    <div>
      <Card className="p-4 flex items-start gap-4 flex-wrap">
        <Avatar username={user.username} url={user.avatar_url} size={72} fontSize={28} />
        <div className="flex-1 min-w-[200px]">
          <h1 className="flex items-center gap-2 flex-wrap text-[22px] font-semibold tracking-[-0.01em] text-tx-strong leading-[28px]">
            {user.username}
            <RoleBadge isFounder={user.is_founder} isAdmin={user.role === "admin"} />
          </h1>
          <p className="font-mono text-[13px] text-tx-meta mt-0.5">
            @{user.username}
            {user.bio ? <span> · <MentionText text={user.bio} /></span> : null}
          </p>
          {user.is_open_to_collab && (
            <span className="mt-2"><Badge variant="collab">open to collaborate</Badge></span>
          )}
          <p className="font-mono text-[11px] leading-[16px] text-tx-meta mt-2">
            Joined {new Date(user.$createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })} · {user.follower_count ?? 0} followers
          </p>
          {/* Developer reputation — denormalized counters, no pills/cards */}
          <p className="font-mono text-[11px] leading-[16px] tracking-wide text-tx-body mt-1">
            {(user.shipped_count ?? 0).toLocaleString("en-US")} Projects Shipped · {(user.comments_count ?? 0).toLocaleString("en-US")} Comments · {(user.upvotes_received ?? 0).toLocaleString("en-US")} Upvotes Received
          </p>
        </div>
        <div className="shrink-0 flex flex-col items-end gap-2">
          {viewer && !isSelf && <FollowButton followeeId={user.$id} initialFollowing={!!following} />}
          {!viewer && <Link href="/login" className="inline-flex items-center bg-accent text-on-accent font-semibold text-[14px] px-4 rounded-btn min-h-[40px] hover:brightness-110 transition duration-state">Follow</Link>}
          {isSelf && (
            <>
              <a href="#edit" className="inline-flex items-center justify-center px-3 py-[5px] rounded-btn border border-line-input text-[13.5px] text-tx-body hover:text-tx-primary min-h-[36px] transition-colors duration-state">
                Edit profile
              </a>
              <Link href="/saved" className="inline-flex items-center justify-center px-3 py-[5px] rounded-btn border border-line-input text-[13.5px] text-tx-body hover:text-tx-primary min-h-[36px] transition-colors duration-state">
                Saved items
              </Link>
              <SignOutButton />
            </>
          )}
        </div>
      </Card>

      <div className="flex items-center gap-2 mt-4 mb-3 flex-wrap">
        {tabLink("posts", "Posts")}
        {tabLink("projects", "Projects")}
        {tabLink("comments", "Comments")}
        {isSelf && (
          <Link
            href={`/u/${user.username}?tab=insights`}
            aria-pressed={tab === "insights"}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-[5px] rounded-btn border text-[13.5px] leading-[20px] min-h-[36px] transition-colors duration-state ${
              tab === "insights" ? "text-tx-strong" : "text-tx-body hover:text-tx-primary"
            }`}
            style={tab === "insights" ? { background: "var(--segment-active)", borderColor: "var(--border-emphasis)" } : { borderColor: "var(--border-input)", background: "var(--canvas)" }}
          >
            <Icon name="lock" size={13} /> Insights
          </Link>
        )}
        {isSelf && tabLink("hidden", "Hidden")}
        {tab === "insights" && (
          <span className="ml-auto flex items-center gap-2">
            <Link href={`/u/${user.username}?tab=insights&range=7`} aria-pressed={range === 7} className={chipLinkCls(range === 7)} style={chipStyle(range === 7)}>7 days</Link>
            <Link href={`/u/${user.username}?tab=insights&range=28`} aria-pressed={range === 28} className={chipLinkCls(range === 28)} style={chipStyle(range === 28)}>28 days</Link>
          </span>
        )}
      </div>

      {tab === "insights" && insights ? (
        insights.totalViews === 0 ? (
          <EmptyState mascot="idle" title="No insights yet" body="Views on your posts will show up here once people start reading them." />
        ) : (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: "views", value: insights.totalViews },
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
            <p className="font-mono text-[11px] text-tx-meta -mt-1">Last {range} days · Only you can see this page</p>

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
                      <div
                        className="w-full rounded-t-[3px]"
                        style={{ height: `${Math.max(6, (d.views / max) * 100)}%`, background: isMax ? "var(--accent)" : "var(--segment-active)" }}
                        title={`${d.day}: ${d.views} views`}
                      />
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
                        <p className="font-mono text-[12px] text-tx-meta">
                          {c.isAnonymous ? "Anon" : `@${c.authorUsername}`} · {timeAgo(c.createdAt)} · {c.contextLabel}
                        </p>
                        <Link href={c.href} className="block text-[14.5px] leading-[22px] text-tx-reading whitespace-pre-wrap line-clamp-3 mt-1 hover:text-tx-primary transition-colors duration-state">
                          {c.body}
                        </Link>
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

      <RailSlot>
        {(user.is_open_to_collab || seeking) && (
          <Card className="p-4">
            <h2 className="font-semibold text-tx-strong text-[14px] mb-3">Looking for</h2>
            <p className="text-[14px] leading-[21px] text-tx-body">
              {seeking?.looking_for ? seeking.looking_for : "Open to collaborate — check the projects for what needs a second pair of hands."}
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

      {isSelf && <ProfileEditor bio={user.bio ?? ""} skills={user.skills ?? []} isOpen={!!user.is_open_to_collab} />}
    </div>
  );
}
