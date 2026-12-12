import { NextResponse } from "next/server";
import { ID } from "node-appwrite";
import { signupSchema } from "@/lib/validation";
import { createAppwriteAccountWithId, syntheticEmail, HttpError, errorResponse } from "@/server/auth";
import { getUserByUsername, getUserByStudentId, getUserByPhone } from "@/server/repos";
import { tables } from "@/server/appwrite";
import { sendOtp, maskPhone } from "@/server/otp";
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
    if (await getUserByPhone(body.phone)) throw new HttpError(409, "That phone number is already registered.");

    const userId = ID.unique();
    await createAppwriteAccountWithId(userId, syntheticEmail(username), body.password, username);
    await tables.users.create({
      username,
      username_lower: username.toLowerCase(),
      student_id: body.student_id,
      phone: body.phone,
      phone_verified: false,
      avatar_url: "",
      avatar_file_id: "",
      bio: "",
      skills: [],
      role: process.env.FIRST_ADMIN_USERNAME?.toLowerCase() === username.toLowerCase() ? ("admin" as never) : ("user" as never),
      is_open_to_collab: false,
      follower_count: 0,
      post_count: 0,
    } as never, { rowId: userId });
    await sendOtp(userId, body.phone, "verify_phone");
    return NextResponse.json({ needsVerification: true, username, maskedPhone: maskPhone(body.phone) });
  } catch (e) {
    return errorResponse(e);
  }
}
