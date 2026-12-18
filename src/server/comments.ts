import type { Comments, Users } from "./generated/appwrite/types";
import type { CommentNode } from "@/components/Comments";
import { aliasColorIndex } from "./aliases";
import type { SealedCommentAuthor } from "./sealed";

/**
 * Build a threaded tree for rendering. Stripping rules live here, server-side.
 * Anonymous comments carry ONLY their public alias snapshot — no author id,
 * no username, and no admin-visible author field ever leaves the server.
 * OP is decided here from sealed data (anon posts) or the named author
 * column (named posts); the client only receives booleans.
 */
export function buildCommentTree(
  comments: Comments[],
  authors: Map<string, Users>,
  opts: {
    /** Legacy: secret threads are anonymous posts now. */
    isSecret?: boolean;
    postIsAnonymous?: boolean;
    /** OP user id for anonymous posts (from sealed link, server-side only). */
    sealedOpUserId?: string | null;
    /** OP user id for named posts (post.author_id). */
    namedOpUserId?: string | null;
    postAuthorId?: string | null;
    viewerIsAdmin?: boolean;
    viewerId?: string | null;
    votes: Map<string, number>;
    saves?: Map<string, boolean>;
    includeDeleted?: boolean;
    sealedCommentAuthors?: Map<string, SealedCommentAuthor>;
  },
): CommentNode[] {
  const postIsAnonymous = opts.postIsAnonymous ?? opts.isSecret ?? false;
  const byId = new Map<string, CommentNode & { parentId: string }>();
  for (const c of comments) {
    if (c.is_removed && !opts.includeDeleted) continue;
    const anonymous = !!c.is_anonymous || !!opts.isSecret;
    const sealed = anonymous ? opts.sealedCommentAuthors?.get(c.$id) ?? null : null;
    const author = !anonymous && c.author_id ? authors.get(c.author_id) : null;
    const aliasName = anonymous ? (c.alias_name || sealed?.alias_name || "Anonymous") : "";
    const isOp = postIsAnonymous
      ? !!sealed && !!opts.sealedOpUserId && sealed.author_id === opts.sealedOpUserId
      : !!author && !!opts.namedOpUserId && author.$id === opts.namedOpUserId;
    const isMine = anonymous
      ? !!opts.viewerId && sealed?.author_id === opts.viewerId
      : !!opts.viewerId && !!c.author_id && c.author_id === opts.viewerId;
    byId.set(c.$id, {
      id: c.$id,
      body: c.body,
      authorUsername: anonymous ? null : author?.username ?? null,
      authorAvatarUrl: anonymous ? null : author?.avatar_url ?? null,
      aliasName: anonymous ? aliasName : null,
      aliasColorIndex: aliasColorIndex(aliasName || "Anonymous"),
      isAnonymous: anonymous,
      isOp,
      isMine,
      deleted: !!c.is_removed,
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
