import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveUser, errorResponse, HttpError } from "@/server/auth";
import { tables } from "@/server/appwrite";
import { getCommunityById } from "@/server/repos";
import { canModerateCommunity } from "@/server/services";
import { COMMUNITY_PALETTE } from "@/lib/communities";

const schema = z.object({
  name: z.string().trim().min(1).max(128).optional(),
  description: z.string().trim().max(500).optional(),
  color: z.enum(COMMUNITY_PALETTE).optional(),
});

/** Community admins (creator / role=admin members / platform admins) can rename, re-describe, recolor. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireActiveUser();
    const { id } = await params;
    const community = await getCommunityById(id);
    if (!community) throw new HttpError(404, "That community doesn't exist.");
    if (!(await canModerateCommunity(user, community))) throw new HttpError(403, "Only community admins can edit this community.");
    const body = schema.parse(await req.json());
    const patch: Record<string, unknown> = {};
    if (body.name !== undefined) patch.name = body.name;
    if (body.description !== undefined) patch.description = body.description;
    if (body.color !== undefined) patch.color = body.color;
    if (Object.keys(patch).length === 0) throw new HttpError(400, "Nothing to update.");
    const updated = await tables.communities.update(community.$id, patch as never);
    return NextResponse.json({ community: updated });
  } catch (e) {
    return errorResponse(e);
  }
}
