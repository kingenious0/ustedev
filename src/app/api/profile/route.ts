import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveUser, errorResponse } from "@/server/auth";
import { tables } from "@/server/appwrite";
import { currentUserPayload } from "@/server/serialize";

const schema = z.object({
  bio: z.string().trim().max(500).default(""),
  skills: z.array(z.string().trim().min(1).max(64)).max(20).default([]),
  is_open_to_collab: z.boolean().default(false),
});

export async function PATCH(req: Request) {
  try {
    const user = await requireActiveUser();
    const body = schema.parse(await req.json());
    const updated = await tables.users.update(user.$id, {
      bio: body.bio, skills: body.skills, is_open_to_collab: body.is_open_to_collab,
    } as never);
    return NextResponse.json({ user: currentUserPayload(updated as never) });
  } catch (e) {
    return errorResponse(e);
  }
}
