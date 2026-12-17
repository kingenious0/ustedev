import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveUser, errorResponse, HttpError } from "@/server/auth";
import { tables } from "@/server/appwrite";
import { getCommunityBySlug, listCommunities } from "@/server/repos";
import { pickCommunityColor } from "@/lib/communities";


const schema = z.object({
  name: z.string().trim().min(1).max(128),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{2,64}$/, "Slug: lowercase letters, numbers, hyphens."),
  description: z.string().trim().max(500).default(""),
});

export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    const body = schema.parse(await req.json());
    if (await getCommunityBySlug(body.slug)) throw new HttpError(409, "That slug is taken.");
    const existing = await listCommunities(100);
    const color = pickCommunityColor(existing.rows.map((c) => c.color));
    const community = await tables.communities.create({
      name: body.name, slug: body.slug, description: body.description, member_count: 1, color,
      created_by: user.$id,
    } as never);
    // The creator is the community's first admin (superpowers scoped to this community).
    await tables.communityMembers.create({ user_id: user.$id, community_id: community.$id, role: "admin" } as never);
    return NextResponse.json({ id: community.$id, slug: community.slug });
  } catch (e) {
    return errorResponse(e);
  }
}
