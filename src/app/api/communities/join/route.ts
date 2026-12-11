import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveUser, errorResponse } from "@/server/auth";
import { toggleCommunityMembership } from "@/server/services";

const schema = z.object({ community_id: z.string().min(1) });

export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    const body = schema.parse(await req.json());
    const joined = await toggleCommunityMembership(user, body.community_id);
    return NextResponse.json({ joined });
  } catch (e) {
    return errorResponse(e);
  }
}
