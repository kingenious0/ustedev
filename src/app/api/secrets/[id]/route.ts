import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveUser, errorResponse, HttpError } from "@/server/auth";
import { getPost } from "@/server/repos";
import { tables } from "@/server/appwrite";
import { isPostAuthor } from "@/server/sealed";

const patchSchema = z.object({ body: z.string().trim().min(1).max(4000) });

async function loadOwned(userId: string, isAdmin: boolean, id: string) {
  const post = await getPost(id);
  if (!post || post.is_removed) throw new HttpError(404, "That post doesn't exist.");
  if (!isAdmin && !(await isPostAuthor(userId, post))) throw new HttpError(403, "That's not your post.");
  return post;
}

/** Legacy secret edit/delete — secrets are anonymous posts now (same ids). */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireActiveUser();
    const { id } = await params;
    const post = await loadOwned(user.$id, user.role === "admin", id);
    const body = patchSchema.parse(await req.json());
    await tables.posts.update(post.$id, { body: body.body, edited_at: new Date().toISOString() } as never);
    return NextResponse.json({ ok: true, id: post.$id });
  } catch (e) {
    return errorResponse(e);
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireActiveUser();
    const { id } = await params;
    const post = await loadOwned(user.$id, user.role === "admin", id);
    await tables.posts.update(post.$id, { is_removed: true } as never);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
