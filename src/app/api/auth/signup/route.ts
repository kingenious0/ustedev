import { NextResponse } from "next/server";
import { ID } from "node-appwrite";
import { signupSchema } from "@/lib/validation";
import { createAppwriteAccountWithId, createSession, setSessionCookie, syntheticEmail, HttpError, errorResponse } from "@/server/auth";
import { getUserByUsername } from "@/server/repos";
import { tables } from "@/server/appwrite";
import { currentUserPayload } from "@/server/serialize";

export async function POST(req: Request) {
  try {
    const body = signupSchema.parse(await req.json());
    const username = body.username.trim();
    const existing = await getUserByUsername(username);
    if (existing) throw new HttpError(409, "That username is taken.");

    const userId = ID.unique();
    await createAppwriteAccountWithId(userId, syntheticEmail(username), body.password, username);
    const user = await tables.users.create({
      username,
      username_lower: username.toLowerCase(),
      student_id: body.student_id,
      avatar_url: "",
      avatar_file_id: "",
      bio: "",
      skills: [],
      role: process.env.FIRST_ADMIN_USERNAME?.toLowerCase() === username.toLowerCase() ? ("admin" as never) : ("user" as never),
      is_open_to_collab: false,
      follower_count: 0,
      post_count: 0,
    } as never, { rowId: userId });
    const secret = await createSession(syntheticEmail(username), body.password);
    await setSessionCookie(secret);
    return NextResponse.json({ user: currentUserPayload(user as never) });
  } catch (e) {
    return errorResponse(e);
  }
}
