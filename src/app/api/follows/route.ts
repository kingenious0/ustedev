import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveUser, errorResponse } from "@/server/auth";
import { toggleFollow } from "@/server/services";

const schema = z.object({ followee_id: z.string().min(1) });

export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    const body = schema.parse(await req.json());
    const following = await toggleFollow(user, body.followee_id);
    return NextResponse.json({ following });
  } catch (e) {
    return errorResponse(e);
  }
}
