import type { Comments, Users } from "./generated/appwrite/types";
import type { CommentNode } from "@/components/Comments";

/** Build a threaded tree for rendering. Stripping rules live here, server-side. */
export function buildCommentTree(
  comments: Comments[],
  authors: Map<string, Users>,
  opts: {
    isSecret: boolean;
    postAuthorId: string;
    viewerIsAdmin: boolean;
    viewerId?: string | null;
    votes: Map<string, number>;
    saves?: Map<string, boolean>;
    includeDeleted?: boolean;
  },
): CommentNode[] {
  const byId = new Map<string, CommentNode & { parentId: string }>();
  for (const c of comments) {
    if (c.is_removed && !opts.includeDeleted) continue;
    const author = c.author_id ? authors.get(c.author_id) : null;
    const anonymous = !!c.is_anonymous || opts.isSecret;
    byId.set(c.$id, {
      id: c.$id,
      body: c.body,
      authorUsername: anonymous ? null : author?.username ?? null,
      authorAvatarUrl: anonymous ? null : author?.avatar_url ?? null,
      isAnonymous: anonymous,
      isOp: !opts.isSecret && !!c.author_id && c.author_id === opts.postAuthorId,
      adminAuthor: opts.viewerIsAdmin && anonymous ? author?.username ?? null : null,
      deleted: !!c.is_removed,
      isMine: !!opts.viewerId && c.author_id === opts.viewerId,
      isAdmin: !anonymous && author?.role === "admin",
      isFounder: !anonymous && !!author?.is_founder,
      isVerified: !anonymous && !!author?.is_usted_verified,
      flairLevel: !anonymous ? author?.flair_level ?? "" : "",
      flairDept: !anonymous ? author?.flair_dept ?? "" : "",
      saved: opts.saves?.get(c.$id) ?? false,
      editedAt: c.edited_at ?? null,
      score: c.score ?? 0,
      vote: opts.votes.get(c.$id) ?? null,
      createdAt: c.$createdAt,
      children: [],
      parentId: c.parent_id ?? "",
    });
  }
  const roots: CommentNode[] = [];
  for (const node of byId.values()) {
    const parent = node.parentId ? byId.get(node.parentId) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }
  return roots;
}
