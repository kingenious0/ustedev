import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveUser, errorResponse, HttpError } from "@/server/auth";
import { tables } from "@/server/appwrite";
import { getPost } from "@/server/repos";
import { currentUserPayload } from "@/server/serialize";

const schema = z.object({
  bio: z.string().trim().max(160).default(""),
  skills: z.array(z.string().trim().min(1).max(64)).max(12).default([]),
  is_open_to_collab: z.boolean().default(false),
  display_name: z.string().trim().max(64).default(""),
  github_username: z.string().trim().max(64).regex(/^[a-zA-Z0-9-]*$/, "Letters, numbers and dashes only.").default(""),
  portfolio_url: z.string().trim().max(512).refine((v) => !v || /^https?:\/\/\S+$/i.test(v), "Start with https://").default(""),
  looking_for: z.string().trim().max(128).default(""),
  pinned_post_id: z.string().trim().max(64).default(""),
});

export async function PATCH(req: Request) {
  try {
    const user = await requireActiveUser();
    const body = schema.parse(await req.json());

    if (body.pinned_post_id) {
      const pinned = await getPost(body.pinned_post_id);
      if (!pinned || pinned.is_removed || pinned.author_id !== user.$id || pinned.type !== "project") {
        throw new HttpError(400, "You can only pin one of your own projects.");
      }
    }

    const updated = await tables.users.update(user.$id, {
      bio: body.bio,
      skills: body.skills,
      is_open_to_collab: body.is_open_to_collab,
      display_name: body.display_name,
      github_username: body.github_username,
      portfolio_url: body.portfolio_url,
      looking_for: body.looking_for,
      pinned_post_id: body.pinned_post_id,
    } as never);
    return NextResponse.json({ user: currentUserPayload(updated as never) });
  } catch (e) {
    return errorResponse(e);
  }
}
