import { NextResponse } from "next/server";
import { errorResponse, HttpError } from "@/server/auth";
import { getPost } from "@/server/repos";
import { incrementRepoClick } from "@/server/services";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const post = await getPost(id);
    if (!post || post.is_removed) throw new HttpError(404, "That post doesn't exist.");
    await incrementRepoClick(post.$id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
