import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveUser, errorResponse, HttpError } from "@/server/auth";
import { adminDeleteContent, canModerateCommunity, isPlatformAdmin } from "@/server/services";
import { getPost, getComment, getCommunityById } from "@/server/repos";

const schema = z.object({
  target_type: z.enum(["post", "secret", "comment"]),
  target_id: z.string().min(1),
  reason: z.string().trim().min(1).max(500),
});

/**
 * Delete with a mandatory reason; the author gets an admin_removed notification.
 * Platform admins/founder anywhere; community admins only inside their community
 * (posts/comments in that community; secrets are global — platform admins only).
 */
export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    const body = schema.parse(await req.json());

    let communityId = "";
    if (body.target_type === "post") {
      const post = await getPost(body.target_id).catch(() => null);
      communityId = post?.community_id ?? "";
    } else if (body.target_type === "comment") {
      const comment = await getComment(body.target_id).catch(() => null);
      if (comment && comment.target_type === "post") {
        const post = await getPost(comment.target_id).catch(() => null);
        communityId = post?.community_id ?? "";
      }
    }
    const community = communityId ? await getCommunityById(communityId).catch(() => null) : null;
    if (!isPlatformAdmin(user) && !(await canModerateCommunity(user, community))) {
      throw new HttpError(403, "Only admins and community admins can delete content this way.");
    }
    await adminDeleteContent(user, body.target_type, body.target_id, body.reason);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
