import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { getUserByUsername, listPosts, getCommunitiesByIds, listMemberships, findFollow, getVotesFor } from "@/server/repos";
import { PostCard } from "@/components/PostCard";
import { Avatar } from "@/components/Avatar";
import { FollowButton } from "@/components/ToggleButtons";
import { ProfileEditor } from "@/components/ProfileEditor";
import { EmptyState } from "@/components/EmptyState";

export const dynamic = "force-dynamic";

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const user = await getUserByUsername(username);
  if (!user) notFound();
  const viewer = await getCurrentUser();
  const isSelf = viewer?.$id === user.$id;
  const following = viewer && !isSelf ? await findFollow(viewer.$id, user.$id) : null;

  const [projectsRes, membershipsRes] = await Promise.all([
    listPosts({ authorId: user.$id, type: "project", limit: 30 }),
    listMemberships(user.$id),
  ]);
  const allPosts = await listPosts({ authorId: user.$id, limit: 1 });
  const communities = await getCommunitiesByIds(membershipsRes.rows.map((m) => m.community_id));
  const votes = await getVotesFor(viewer?.$id ?? null, "post", projectsRes.rows.map((p) => p.$id));

  return (
    <div>
      <div className="flex items-start gap-md flex-wrap">
        <Avatar username={user.username} url={user.avatar_url} size={56} />
        <div className="flex-1 min-w-[200px]">
          <h1 className="font-headline text-headline-lg text-text-primary">{user.username}</h1>
          <p className="font-label text-label-md text-text-meta">@{user.username}</p>
          {user.bio && <p className="font-body text-body-md text-text-body mt-sm max-w-[480px]">{user.bio}</p>}
          {user.is_open_to_collab && (
            <span className="inline-block mt-sm border border-accent text-accent font-label text-label-sm px-sm py-1">Open to collaborate</span>
          )}
          <p className="font-label text-label-md text-text-meta mt-md">
            {allPosts.total} {allPosts.total === 1 ? "post" : "posts"} · {user.follower_count ?? 0} followers
          </p>
        </div>
        <div className="shrink-0 pt-1">
          {viewer && !isSelf && <FollowButton followeeId={user.$id} initialFollowing={!!following} />}
          {!viewer && <Link href="/login" className="font-label text-label-md text-accent hover:text-text-primary transition-colors duration-state-change ease-state-change">Follow</Link>}
        </div>
      </div>

      <div className="grid md:grid-cols-[1fr_220px] gap-xl mt-xl">
        <div>
          <h2 className="font-label text-label-sm text-text-faint">Projects</h2>
          <div className="mt-sm">
            {projectsRes.rows.length === 0 ? (
              <EmptyState title="No projects yet." body={isSelf ? "Ship something, then post it." : undefined} />
            ) : (
              projectsRes.rows.map((p) => (
                <PostCard key={p.$id} post={p} author={user} community={p.community_id ? communities.get(p.community_id) ?? null : null} vote={votes.get(p.$id) ?? null} showStatus upvoteOnly />
              ))
            )}
          </div>
        </div>
        <aside className="flex flex-col gap-xl">
          <div>
            <h3 className="font-label text-label-sm text-text-faint">Skills</h3>
            {user.skills && user.skills.length > 0 ? (
              <p className="font-label text-label-md text-text-secondary mt-sm leading-[20px]">{user.skills.join(" · ")}</p>
            ) : (
              <p className="font-label text-label-md text-text-faint mt-sm">none listed</p>
            )}
          </div>
          <div>
            <h3 className="font-label text-label-sm text-text-faint">Communities</h3>
            {communities.size > 0 ? (
              <div className="flex flex-col gap-xs mt-sm">
                {[...communities.values()].map((c) => (
                  <Link key={c.$id} href={`/c/${c.slug}`} className="font-label text-label-md text-text-secondary hover:text-accent transition-colors duration-state-change ease-state-change">c/{c.slug}</Link>
                ))}
              </div>
            ) : (
              <p className="font-label text-label-md text-text-faint mt-sm">none joined</p>
            )}
          </div>
        </aside>
      </div>

      {isSelf && (
        <ProfileEditor bio={user.bio ?? ""} skills={user.skills ?? []} isOpen={!!user.is_open_to_collab} />
      )}
    </div>
  );
}
