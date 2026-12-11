import { NextResponse } from "next/server";
import { commentSchema } from "@/lib/validation";
import { requireActiveUser, errorResponse, HttpError } from "@/server/auth";
import { createCommentRecord } from "@/server/services";
import { getPost, getSecret } from "@/server/repos";

export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    const body = commentSchema.parse(await req.json());
    const target = body.target_type === "post" ? await getPost(body.target_id) : await getSecret(body.target_id);
    if (!target || target.is_removed) throw new HttpError(404, "That post doesn't exist.");
    const comment = await createCommentRecord(user, body.target_type, body.target_id, body.body, body.parent_id);
    return NextResponse.json({ id: comment.$id });
  } catch (e) {
    return errorResponse(e);
  }
}
