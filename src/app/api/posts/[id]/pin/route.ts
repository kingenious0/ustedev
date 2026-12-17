import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveUser, errorResponse, HttpError } from "@/server/auth";
import { tables } from "@/server/appwrite";
import { getPost, getCommunityById } from "@/server/repos";
import { canModerateCommunity } from "@/server/services";

const schema = z.object({ pinned: z.boolean() });

/** Pin/unpin a post: platform admins/founder anywhere; community admins inside their community. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireActiveUser();
    const { id } = await params;
    const post = await getPost(id);
    if (!post || post.is_removed) throw new HttpError(404, "That post doesn't exist.");
    const community = post.community_id ? await getCommunityById(post.community_id).catch(() => null) : null;
    if (!(await canModerateCommunity(user, community))) {
      throw new HttpError(403, "Only community admins and platform admins can pin posts.");
    }
    const { pinned } = schema.parse(await req.json());
    await tables.posts.update(post.$id, {
      is_pinned: pinned,
      pinned_at: pinned ? new Date().toISOString() : "",
    } as never);
    return NextResponse.json({ ok: true, pinned });
  } catch (e) {
    return errorResponse(e);
  }
}
