import { NextResponse } from "next/server";
import { voteSchema } from "@/lib/validation";
import { requireActiveUser, errorResponse } from "@/server/auth";
import { castVote } from "@/server/services";

export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    const body = voteSchema.parse(await req.json());
    const result = await castVote(user, body.target_type, body.target_id, body.value, body.allow_downvote, body.poll_option ?? undefined);
    return NextResponse.json(result);
  } catch (e) {
    return errorResponse(e);
  }
}
