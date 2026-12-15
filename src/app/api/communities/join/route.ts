import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveUser, errorResponse } from "@/server/auth";
import { toggleCommunityMembership, setCommunityPostNotify } from "@/server/services";

const schema = z.object({
  community_id: z.string().min(1),
  notify_new_posts: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    const body = schema.parse(await req.json());
    const result = await toggleCommunityMembership(user, body.community_id, body.notify_new_posts ?? false);
    return NextResponse.json(result);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireActiveUser();
    const body = z.object({ community_id: z.string().min(1), notify_new_posts: z.boolean() }).parse(await req.json());
    await setCommunityPostNotify(user, body.community_id, body.notify_new_posts);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
