import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveUser, errorResponse, HttpError } from "@/server/auth";
import { tables } from "@/server/appwrite";
import { getPost } from "@/server/repos";
import { currentUserPayload } from "@/server/serialize";

/** "example.dev" -> "https://example.dev"; full URLs are kept as-is. */
const withScheme = (v: string) => {
  const t = v.trim();
  if (!t) return "";
  return /^https?:\/\//i.test(t) ? t : `https://${t}`;
};

/** Accepts "@name", a full github.com URL or a bare username; stores the username. */
const githubHandle = (v: string) =>
  v.trim()
    .replace(/^@/, "")
    .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
    .replace(/\/+$/, "");

const schema = z.object({
  // 500 matches the DB column so an existing long bio never blocks an unrelated edit.
  bio: z.string().trim().max(500).default(""),
  skills: z.array(z.string().trim().min(1).max(64)).max(12).default([]),
  is_open_to_collab: z.boolean().default(false),
  display_name: z.string().trim().max(64).default(""),
  github_username: z.string().trim().max(200).default("").transform(githubHandle)
    .refine((v) => /^[a-zA-Z0-9-]*$/.test(v), "GitHub usernames use letters, numbers and dashes only."),
  portfolio_url: z.string().trim().max(500).default("").transform(withScheme)
    .refine((v) => !v || /^https?:\/\/[^\s]+\.[^\s]+$/i.test(v), "Enter a valid URL, like example.dev"),
  looking_for: z.string().trim().max(128).default(""),
  pinned_post_id: z.string().trim().max(64).default(""),
  notify_secrets: z.boolean().optional(),
  notify_community_posts: z.boolean().optional(),
  flair_level: z.enum(["", "L100", "L200", "L300", "L400", "Final Year", "Alumni"]).optional(),
  flair_dept: z.string().trim().max(32).optional(),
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
      ...(typeof body.notify_secrets === "boolean" ? { notify_secrets: body.notify_secrets } : {}),
      ...(typeof body.notify_community_posts === "boolean" ? { notify_community_posts: body.notify_community_posts } : {}),
      ...(typeof body.flair_level === "string" ? { flair_level: body.flair_level } : {}),
      ...(typeof body.flair_dept === "string" ? { flair_dept: body.flair_dept } : {}),
    } as never);
    return NextResponse.json({ user: currentUserPayload(updated as never) });
  } catch (e) {
    return errorResponse(e);
  }
}
