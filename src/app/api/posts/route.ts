import { NextResponse } from "next/server";
import { postSchema } from "@/lib/validation";
import { requireActiveUser, errorResponse, HttpError } from "@/server/auth";
import { tables } from "@/server/appwrite";
import { after } from "next/server";
import { resolveCommunityId, bumpPostCount, linkAttachments, adjustUserCounter, notifyMentions, notifyCommunityPost } from "@/server/services";

export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    const body = postSchema.parse(await req.json());
    if (body.type === "project" && !body.repo_url.trim()) {
      throw new HttpError(400, "Repo URL is required for a project.");
    }
    if (body.type === "project" && body.repo_url && !/^https?:\/\//i.test(body.repo_url)) {
      throw new HttpError(400, "Repo URL must start with http:// or https://");
    }
    if (body.live_url && !/^https?:\/\//i.test(body.live_url)) {
      throw new HttpError(400, "Live URL must start with http:// or https://");
    }
    if (body.link_url && !/^https?:\/\//i.test(body.link_url)) {
      throw new HttpError(400, "Link URL must start with http:// or https://");
    }
    const communityId = await resolveCommunityId(body.community_slug);
    const post = await tables.posts.create({
      author_id: user.$id,
      community_id: communityId,
      type: body.type as never,
      title: body.title,
      body: body.body,
      tech_stack: body.tech_stack,
      repo_url: body.repo_url,
      live_url: body.live_url,
      link_url: body.link_url,
      looking_for: body.looking_for,
      collab_intent: body.collab_intent as never,
      compensation: body.compensation as never,
      is_open_to_collab: body.is_open_to_collab || body.collab_intent === "seeking_teammates",
      upvotes: 0,
      comment_count: 0,
      status: body.type === "project" ? (body.status as never) : (null as never),
      is_removed: false,
    } as never);
    await linkAttachments(user, "post", post.$id, body.attachment_ids);
    await bumpPostCount(user.$id);
    if (body.type === "project" && body.status === "shipped") await adjustUserCounter(user.$id, "shipped_count", 1);
    await notifyMentions(user, [body.title, body.body], "post", post.$id, body.body || body.title);
    if (communityId) {
      after(() => notifyCommunityPost(user, post.$id, communityId, body.title));
    }
    return NextResponse.json({ id: post.$id });
  } catch (e) {
    return errorResponse(e);
  }
}
