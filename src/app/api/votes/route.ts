import { NextResponse } from "next/server";
import { voteSchema } from "@/lib/validation";
import { requireActiveUser, getCurrentUser, ensureGuestPollVoterId, getGuestPollVoterId, hashIpForRateLimit, HttpError, errorResponse } from "@/server/auth";
import { castVote, castPollVote, retireGuestPollVote } from "@/server/services";
import { resolveActor, logImpersonation } from "@/server/actAs";
import { checkRateLimit, clientIp } from "@/server/ratelimit";

export async function POST(req: Request) {
  try {
    const raw = (await req.json()) as Record<string, unknown>;
    const body = voteSchema.parse(raw);
    const isPollVote = body.poll_option !== undefined && body.poll_option !== null && body.target_type === "post";

    // Signed-out poll voting: allowed, recorded server-side under a random
    // per-browser guest token (httpOnly cookie), IP rate-limited. Everything
    // else still requires an account. Guests can only vote on polls.
    const sessionUser = await getCurrentUser().catch(() => null);
    if (!sessionUser && isPollVote) {
      const allowed = await checkRateLimit(`pollguest:${hashIpForRateLimit(clientIp(req))}`, 120, 3600);
      if (!allowed) throw new HttpError(429, "You're voting too fast. Try again in a bit.");
      const guestVoterId = await ensureGuestPollVoterId();
      const result = await castPollVote(guestVoterId, body.target_id, body.poll_option ?? null);
      return NextResponse.json(result);
    }

    const activeUser = await requireActiveUser();
    // Admin switcher: bots are allowed here (vote-only) but nowhere else.
    const { actor, isOverride } = await resolveActor(activeUser, typeof raw.actor_id === "string" ? raw.actor_id : null, "vote");
    const result = await castVote(actor, body.target_type, body.target_id, body.value, body.allow_downvote, body.poll_option ?? undefined);
    if (isOverride) await logImpersonation(activeUser.$id, actor.$id, "vote.cast", body.target_id, `${body.target_type} vote`);
    // Same browser previously voted signed-out: retire that guest vote so the
    // signed-in vote replaces it instead of double-counting.
    if (isPollVote && result.pollOption !== null && !isOverride) {
      const guestVoterId = await getGuestPollVoterId();
      if (guestVoterId) await retireGuestPollVote(guestVoterId, body.target_id).catch(() => undefined);
    }
    return NextResponse.json(result);
  } catch (e) {
    return errorResponse(e);
  }
}
