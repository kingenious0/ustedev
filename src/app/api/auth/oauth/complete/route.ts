import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionSecret, getAccount, errorResponse, HttpError } from "@/server/auth";
import { tables } from "@/server/appwrite";
import { getUserById, getUserByUsername, getUserByStudentId } from "@/server/repos";
import { USERNAME_RE, STUDENT_ID_RE, isUstedStudentIdFormat } from "@/lib/validation";
import { currentUserPayload } from "@/server/serialize";

const schema = z.object({
  username: z.string().transform((s) => s.trim().toLowerCase()).pipe(z.string().regex(USERNAME_RE)),
  student_id: z.string().regex(STUDENT_ID_RE),
});

/**
 * Finish an OAuth signup: the Appwrite account already exists (session
 * cookie set by the callback); here we create the matching users row with
 * the chosen username + index number. Verified badge follows the same
 * format rule as password signup.
 */
export async function POST(req: Request) {
  try {
    const secret = await getSessionSecret();
    if (!secret) throw new HttpError(401, "Sign in with GitHub first.");
    const account = await getAccount(secret).catch(() => null);
    if (!account?.$id) throw new HttpError(401, "That GitHub sign-in session expired. Try again.");

    const existing = await getUserById(account.$id);
    if (existing) return NextResponse.json({ user: currentUserPayload(existing) });

    const body = schema.parse(await req.json());
    const username = body.username;
    if (await getUserByUsername(username)) throw new HttpError(409, "That username is taken.");
    if (await getUserByStudentId(body.student_id)) throw new HttpError(409, "That index number is already registered.");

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
      display_name: typeof account.name === "string" ? account.name.slice(0, 64) : "",
      is_usted_verified: isUstedStudentIdFormat(body.student_id),
      role: process.env.FIRST_ADMIN_USERNAME?.toLowerCase() === username.toLowerCase() ? ("admin" as never) : ("user" as never),
      is_open_to_collab: false,
      follower_count: 0,
      post_count: 0,
    } as never, { rowId: account.$id });
    return NextResponse.json({ user: currentUserPayload(user as never) });
  } catch (e) {
    return errorResponse(e);
  }
}
