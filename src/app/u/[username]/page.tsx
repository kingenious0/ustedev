import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import {
  getUserByUsername, listPosts, getCommunitiesByIds, listMemberships,
  findFollow, getVotesFor, listCommentsByAuthor, getPost, getSecret, listAttachmentsFor, getSavesFor, listUserHidden,
} from "@/server/repos";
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
  searchParams: Promise<{ tab?: string }>;
}) {
  const [{ username }, sp] = await Promise.all([params, searchParams]);
  const user = await getUserByUsername(username);
  if (!user) notFound();
  const viewer = await getCurrentUser();
  const isSelf = viewer?.$id === user.$id;
  const tab = sp.tab === "projects" || sp.tab === "comments" || (sp.tab === "hidden" && isSelf) ? sp.tab : "posts";
  const following = viewer && !isSelf ? await findFollow(viewer.$id, user.$id) : null;

  const [allPostsRes, projectsRes, membershipsRes, commentsRes, seekingRes] = await Promise.all([
    listPosts({ authorId: user.$id, limit: 30 }),
    listPosts({ authorId: user.$id, type: "project", limit: 30 }),
    listMemberships(user.$id),
    tab === "comments" ? listCommentsByAuthor(user.$id) : Promise.resolve({ rows: [] as Awaited<ReturnType<typeof listCommentsByAuthor>>["rows"], total: 0 }),
    listPosts({ authorId: user.$id, collabIntent: "seeking_team", limit: 1 }),
  ]);
  const communities = await getCommunitiesByIds(membershipsRes.rows.map((m) => m.community_id));
  const visiblePosts = tab === "projects" ? projectsRes.rows : tab === "posts" ? allPostsRes.rows : [];
  const [votes, attachments, saves] = await Promise.all([
    getVotesFor(viewer?.$id ?? null, "post", visiblePosts.map((p) => p.$id)),
    listAttachmentsFor("post", visiblePosts.map((p) => p.$id)),
    getSavesFor(viewer?.$id ?? null, "post", visiblePosts.map((p) => p.$id)),
  ]);

  // Resolve comment targets for the Comments tab
  const commentTargets = new Map<string, string>();
  if (tab === "comments") {
    const targets = await Promise.all(
      commentsRes.rows.map(async (c) => {
        if (c.target_type === "post") {
          const p = await getPost(c.target_id).catch(() => null);
          return [c.$id, p ? `/post/${p.$id}` : "/"] as const;
        }
        return [c.$id, `/secrets/${c.target_id}`] as const;
      }),
    );
    targets.forEach(([id, href]) => commentTargets.set(id, href));
    void getSecret;
  }

  const hiddenResolved = tab === "hidden" && isSelf ? await resolveItems((await listUserHidden(user.$id)).rows, viewer) : null;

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
        {isSelf && tabLink("hidden", "Hidden")}
      </div>

      {tab === "hidden" && hiddenResolved ? (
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
        <Card className="overflow-hidden divide-y divide-line">
          {commentsRes.rows.length === 0 ? (
            <EmptyState title="No comments yet." />
          ) : (
            commentsRes.rows.map((c) => (
              <Link key={c.$id} href={commentTargets.get(c.$id) ?? "/"} className="block px-4 py-3.5 hover:bg-row-hover transition-colors duration-state">
                <span className="block font-mono text-[12px] text-tx-meta">
                  {c.is_anonymous ? "Anon" : `@${user.username}`} · {timeAgo(c.$createdAt)} · {c.target_type === "secret" ? "on a secret" : "on a post"}
                </span>
                <span className="block text-[14.5px] leading-[22px] text-tx-reading mt-1 line-clamp-2">{c.body}</span>
              </Link>
            ))
          )}
        </Card>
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
