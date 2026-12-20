import { NextResponse } from "next/server";
import { after } from "next/server";
import { secretSchema } from "@/lib/validation";
import { requireActiveUser, errorResponse } from "@/server/auth";
import { tables } from "@/server/appwrite";
import { linkAttachments, fetchAttachments, notifyMentions, notifyAnonPost, assertAccountRateLimit } from "@/server/services";
import { aliasFor } from "@/server/aliases";
import { selfHarmSupportFor } from "@/server/sealed";

/** Legacy secrets endpoint — now creates an anonymous post (secrets migrated into posts). */
export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    await assertAccountRateLimit(user, "posts");
    const body = secretSchema.parse(await req.json());
    const attachmentRows = await fetchAttachments(body.attachment_ids, { secret: true });
    const supportPromise = selfHarmSupportFor(body.body).catch(() => null);
    const post = await tables.posts.create({
      type: "post" as never,
      is_anonymous: true,
      poll_options: [],
      title: "",
      body: body.body,
      tech_stack: [],
      collab_intent: "none" as never,
      compensation: "learning" as never,
      is_open_to_collab: false,
      upvotes: 0,
      comment_count: 0,
      is_removed: false,
    } as never);
    const alias = await aliasFor(post.$id, user.$id);
    await tables.sealedPostAuthors.create({ post_id: post.$id, author_id: user.$id, alias_name: alias } as never).catch(() => undefined);
    try {
      await linkAttachments(user, "post", post.$id, body.attachment_ids, attachmentRows);
    } catch (e) {
      await tables.posts.delete(post.$id).catch(() => undefined);
      throw e;
    }
    after(() => notifyMentions(user, [body.body], "post", post.$id, body.body, { anonymous: true }).catch(() => undefined));
    after(() => notifyAnonPost(user, post.$id, `Anonymous ${alias} posted: ${body.body.slice(0, 120)}`));
    const support = await supportPromise;
    if (support) {
      after(() => tables.reports.create({
        reporter_id: user.$id, target_id: post.$id, target_type: "post" as never,
        reason: "Other", note: "self-harm-review", status: "pending" as never, action: "", moderator_note: "", reviewed_by: "",
      } as never).catch(() => undefined));
    }
    return NextResponse.json({ id: post.$id, ...(support ? { support } : {}) });
  } catch (e) {
    return errorResponse(e);
  }
}
