import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveUser, errorResponse, HttpError } from "@/server/auth";
import { getComment } from "@/server/repos";
import { tables } from "@/server/appwrite";

const schema = z.object({ body: z.string().trim().min(1).max(4000) });

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireActiveUser();
    const { id } = await params;
    const body = schema.parse(await req.json());
    const comment = await getComment(id);
    if (!comment || comment.is_removed) throw new HttpError(404, "That comment doesn't exist.");
    if (comment.author_id !== user.$id) throw new HttpError(403, "That's not your comment.");
    await tables.comments.update(comment.$id, { body: body.body, edited_at: new Date().toISOString() } as never);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
