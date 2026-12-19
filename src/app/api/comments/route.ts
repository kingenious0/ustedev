import { NextResponse } from "next/server";
import { commentSchema } from "@/lib/validation";
import { requireActiveUser, errorResponse, HttpError } from "@/server/auth";
import { createCommentRecord } from "@/server/services";
import { getPost } from "@/server/repos";
import { tables } from "@/server/appwrite";
import { selfHarmSupportFor } from "@/server/sealed";
import { resolveActor, logImpersonation } from "@/server/actAs";

export async function POST(req: Request) {
  try {
    const sessionUser = await requireActiveUser();
    const raw = (await req.json()) as Record<string, unknown>;
    const body = commentSchema.parse(raw);
    const { actor: user, isOverride } = await resolveActor(sessionUser, typeof raw.actor_id === "string" ? raw.actor_id : null, "comment");
    // Legacy "secret" targets were migrated to posts with the same id.
    const targetType = "post" as const;
    const target = await getPost(body.target_id);
    if (!target || target.is_removed) throw new HttpError(404, "That post doesn't exist.");
    const comment = await createCommentRecord(user, targetType, body.target_id, body.body, body.parent_id, {
      postAsMe: body.post_as_me,
      confirmOpReveal: body.confirm_op_reveal,
    });
    if (isOverride) await logImpersonation(sessionUser.$id, user.$id, "comment.create", comment.$id, body.body.slice(0, 60));
    const support = await selfHarmSupportFor(body.body).catch(() => null);
    if (support) {
      await tables.reports.create({
        reporter_id: user.$id, target_id: comment.$id, target_type: "comment" as never,
        reason: "Other", note: "self-harm-review", status: "pending" as never, action: "", moderator_note: "", reviewed_by: "",
      } as never).catch(() => undefined);
    }
    return NextResponse.json({ id: comment.$id, ...(support ? { support } : {}) });
  } catch (e) {
    return errorResponse(e);
  }
}
