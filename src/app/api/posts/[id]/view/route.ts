import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { getCurrentUser, errorResponse, HttpError } from "@/server/auth";
import { getPost } from "@/server/repos";
import { countPostView } from "@/server/services";

const ANON_COOKIE = "ustedev_vid";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const post = await getPost(id);
    if (!post || post.is_removed) throw new HttpError(404, "That post doesn't exist.");
    const user = await getCurrentUser().catch(() => null);
    let viewerKey = user?.$id ?? "";
    if (!viewerKey) {
      const store = await cookies();
      viewerKey = store.get(ANON_COOKIE)?.value ?? "";
      if (!viewerKey) {
        viewerKey = randomUUID();
        store.set(ANON_COOKIE, viewerKey, {
          httpOnly: true,
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 365,
          secure: process.env.NODE_ENV === "production",
        });
      }
    }
    const counted = await countPostView(post.$id, viewerKey, post.author_id ?? "");
    return NextResponse.json({ counted });
  } catch (e) {
    return errorResponse(e);
  }
}
