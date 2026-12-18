import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveUser, errorResponse, HttpError } from "@/server/auth";
import { getComment } from "@/server/repos";
import { tables } from "@/server/appwrite";
import { notifyMentions, adjustCount, adjustUserCounter } from "@/server/services";
import { isCommentAuthor, resolveCommentAuthorId } from "@/server/sealed";
import { findMentions } from "@/lib/mentions";

const schema = z.object({ body: z.string().trim().min(1).max(4000) });

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireActiveUser();
    const { id } = await params;
    const body = schema.parse(await req.json());
    const comment = await getComment(id);
    if (!comment || comment.is_removed) throw new HttpError(404, "That comment doesn't exist.");
    if (!(await isCommentAuthor(user.$id, comment))) throw new HttpError(403, "That's not your comment.");
    await tables.comments.update(comment.$id, { body: body.body, edited_at: new Date().toISOString() } as never);
    const oldMentions = new Set(findMentions(comment.body));
    const addedMentions = findMentions(body.body).filter((n) => !oldMentions.has(n));
    if (addedMentions.length > 0) {
      await notifyMentions(user, [body.body], "comment", comment.$id, body.body, {
        onlyUsernames: addedMentions,
        anonymous: !!comment.is_anonymous || comment.target_type === "secret",
      });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireActiveUser();
    const { id } = await params;
    const comment = await getComment(id);
    if (!comment || comment.is_removed) throw new HttpError(404, "That comment doesn't exist.");
    if (user.role !== "admin" && !(await isCommentAuthor(user.$id, comment))) throw new HttpError(403, "That's not your comment.");
    await tables.comments.update(comment.$id, { is_removed: true } as never);
    await adjustCount("posts", comment.target_id, "comment_count", -1);
    await adjustUserCounter(await resolveCommentAuthorId(comment), "comments_count", -1);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
