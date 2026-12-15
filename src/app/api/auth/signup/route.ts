import { NextResponse } from "next/server";
import { ID } from "node-appwrite";
import { signupSchema, isUstedStudentIdFormat } from "@/lib/validation";
import { createAppwriteAccountWithId, createSession, setSessionCookie, syntheticEmail, HttpError, errorResponse } from "@/server/auth";
import { getUserByUsername, getUserByStudentId } from "@/server/repos";
import { tables } from "@/server/appwrite";
import { currentUserPayload } from "@/server/serialize";
import { checkRateLimit, clientIp } from "@/server/ratelimit";

export async function POST(req: Request) {
  try {
    if (!(await checkRateLimit(`signup:${clientIp(req)}`, 5, 3600))) {
      throw new HttpError(429, "Too many accounts from here. Try again later.");
    }
    const body = signupSchema.parse(await req.json());
    const username = body.username;
    if (await getUserByUsername(username)) throw new HttpError(409, "That username is taken.");
    if (await getUserByStudentId(body.student_id)) throw new HttpError(409, "That index number is already registered.");

    const userId = ID.unique();
    await createAppwriteAccountWithId(userId, syntheticEmail(username), body.password, username);
    const user = await tables.users.create({
      username,
      username_lower: username.toLowerCase(),
      student_id: body.student_id,
      phone: null,
      phone_verified: true,
      avatar_url: "",
      avatar_file_id: "",
      bio: "",
      skills: [],
      is_usted_verified: isUstedStudentIdFormat(body.student_id),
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
