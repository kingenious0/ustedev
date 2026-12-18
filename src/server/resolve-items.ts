import { getPost, getSecret, getComment, getUsersByIds, getCommunitiesByIds, getVotesFor, getSavesFor, listAttachmentsFor, listMemberships } from "./repos";
import type { Users } from "./generated/appwrite/types";
import type { RowProps as PostRowProps } from "@/components/PostCard";
import type { SecretRowProps } from "@/components/PostCard";

export interface ResolvedCommentItem {
  commentId: string;
  body: string;
  createdAt: string;
  authorUsername: string | null;
  isAnonymous: boolean;
  href: string;
  contextLabel: string;
  targetType: string;
  targetId: string;
}

export interface ResolvedItems {
  postItems: PostRowProps[];
  secretItems: SecretRowProps[];
  commentItems: ResolvedCommentItem[];
}

interface ItemRowLike { target_type?: string | null; target_id: string }

/** Resolve post/secret/comment rows (saves or hidden) into render-ready items for the viewer. */
export async function resolveItems(
  rows: ItemRowLike[],
  viewer: { $id: string; role?: string | null; is_founder?: boolean | null } | null,
): Promise<ResolvedItems> {
  const postIds = rows.filter((r) => r.target_type === "post").map((r) => r.target_id);
  const secretIds = rows.filter((r) => r.target_type === "secret").map((r) => r.target_id);
  const commentIds = rows.filter((r) => r.target_type === "comment").map((r) => r.target_id);

  const [posts, secrets, comments] = await Promise.all([
    Promise.all(postIds.map((id) => getPost(id))),
    Promise.all(secretIds.map((id) => getSecret(id))),
    Promise.all(commentIds.map((id) => getComment(id))),
  ]);
  const livePosts = posts.filter((p) => p && !p.is_removed) as NonNullable<typeof posts[number]>[];
  const liveSecrets = secrets.filter((s) => s && !s.is_removed) as NonNullable<typeof secrets[number]>[];
  const liveComments = comments.filter((c) => c && !c.is_removed) as NonNullable<typeof comments[number]>[];

  const [authors, communities, postVotes, secretVotes, postSaves, secretSaves, postAtts, secretAtts, viewerMembershipsRes] = await Promise.all([
    getUsersByIds([...livePosts.map((p) => p.author_id ?? ""), ...liveSecrets.map((s) => s.author_id), ...liveComments.map((c) => c.author_id ?? "")]),
    getCommunitiesByIds(livePosts.map((p) => p.community_id ?? "")),
    getVotesFor(viewer?.$id ?? null, "post", livePosts.map((p) => p.$id)),
    getVotesFor(viewer?.$id ?? null, "secret", liveSecrets.map((s) => s.$id)),
    getSavesFor(viewer?.$id ?? null, "post", livePosts.map((p) => p.$id)),
    getSavesFor(viewer?.$id ?? null, "secret", liveSecrets.map((s) => s.$id)),
    listAttachmentsFor("post", livePosts.map((p) => p.$id)),
    listAttachmentsFor("secret", liveSecrets.map((s) => s.$id)),
    viewer ? listMemberships(viewer.$id).catch(() => ({ rows: [] as Awaited<ReturnType<typeof listMemberships>>["rows"] })) : Promise.resolve({ rows: [] as Awaited<ReturnType<typeof listMemberships>>["rows"] }),
  ]);
  const viewerRoleByCommunity = new Map(viewerMembershipsRes.rows.map((m) => [m.community_id, m.role ?? "member"] as const));
  const isPlatformAdminViewer = viewer?.role === "admin" || !!viewer?.is_founder;
  const canModeratePost = (p: (typeof livePosts)[number]) =>
    !!viewer && (isPlatformAdminViewer || (p.community_id ? communities.get(p.community_id)?.created_by === viewer.$id || viewerRoleByCommunity.get(p.community_id) === "admin" : false));

  const byRowOrder = new Map<string, number>();
  rows.forEach((r, i) => byRowOrder.set(`${r.target_type}:${r.target_id}`, i));

  const postItems: PostRowProps[] = livePosts
    .sort((a, b) => (byRowOrder.get(`post:${a.$id}`) ?? 0) - (byRowOrder.get(`post:${b.$id}`) ?? 0))
    .map((p) => ({
      post: p,
      author: authors.get(p.author_id ?? "") ?? null,
      community: p.community_id ? communities.get(p.community_id) ?? null : null,
      vote: postVotes.get(p.$id) ?? null,
      attachments: postAtts.get(p.$id) ?? [],
      saved: postSaves.get(p.$id) ?? false,
      isLoggedIn: !!viewer,
      viewerId: viewer?.$id ?? null,
      viewerIsAdmin: viewer?.role === "admin" || !!viewer?.is_founder,
      canPin: canModeratePost(p),
      canModerateCommunity: canModeratePost(p),
    }));

  const secretItems: SecretRowProps[] = liveSecrets
    .sort((a, b) => (byRowOrder.get(`secret:${a.$id}`) ?? 0) - (byRowOrder.get(`secret:${b.$id}`) ?? 0))
    .map((s) => ({
      secret: s,
      vote: secretVotes.get(s.$id) ?? null,
      attachments: secretAtts.get(s.$id) ?? [],
      saved: secretSaves.get(s.$id) ?? false,
      isLoggedIn: !!viewer,
      viewerId: viewer?.$id ?? null,
      viewerIsAdmin: viewer?.role === "admin",
      authorUsername: viewer && (viewer.$id === s.author_id || viewer.role === "admin") ? authors.get(s.author_id)?.username ?? null : null,
    }));

  const commentItems: ResolvedCommentItem[] = liveComments
    .sort((a, b) => (byRowOrder.get(`comment:${a.$id}`) ?? 0) - (byRowOrder.get(`comment:${b.$id}`) ?? 0))
    .map((c) => {
      const author: Users | undefined = c.author_id ? authors.get(c.author_id) : undefined;
      const anonymous = !!c.is_anonymous || c.target_type === "secret";
      return {
        commentId: c.$id,
        body: c.body,
        createdAt: c.$createdAt,
        authorUsername: anonymous ? null : author?.username ?? null,
        isAnonymous: anonymous,
        href: c.target_type === "secret" ? `/secrets/${c.target_id}` : `/post/${c.target_id}#comments`,
        contextLabel: c.is_anonymous || c.target_type === "secret" ? "on an anonymous post" : "on a post",
        targetType: c.target_type,
        targetId: c.target_id,
      };
    });

  return { postItems, secretItems, commentItems };
}
