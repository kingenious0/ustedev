import { NextResponse } from "next/server";
import { voteSchema } from "@/lib/validation";
import { requireActiveUser, errorResponse } from "@/server/auth";
import { castVote } from "@/server/services";
import { resolveActor, logImpersonation } from "@/server/actAs";

export async function POST(req: Request) {
  try {
    const sessionUser = await requireActiveUser();
    const raw = (await req.json()) as Record<string, unknown>;
    const body = voteSchema.parse(raw);
    // Admin switcher: bots are allowed here (vote-only) but nowhere else.
    const { actor, isOverride } = await resolveActor(sessionUser, typeof raw.actor_id === "string" ? raw.actor_id : null, "vote");
    const result = await castVote(actor, body.target_type, body.target_id, body.value, body.allow_downvote, body.poll_option ?? undefined);
    if (isOverride) await logImpersonation(sessionUser.$id, actor.$id, "vote.cast", body.target_id, `${body.target_type} vote`);
    return NextResponse.json(result);
  } catch (e) {
    return errorResponse(e);
  }
}
