import { NextResponse } from "next/server";
import { z } from "zod";
import { normalizePhone } from "@/lib/validation";
import {
  errorResponse, HttpError, createSession, deleteSession, syntheticEmail, getCurrentUser,
} from "@/server/auth";
import { getUserByPhone } from "@/server/repos";
import { tables } from "@/server/appwrite";
import { sendOtp, maskPhone } from "@/server/otp";

const schema = z.object({
  phone: z.string().min(1),
  password: z.string().min(1),
  username: z.string().trim().min(1).optional(),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    // Two modes: logged-in user, or pre-verification signup flow (username + password proves ownership).
    let user = await getCurrentUser().catch(() => null);
    if (!user && body.username) {
      const { getUserByUsername } = await import("@/server/repos");
      user = await getUserByUsername(body.username.trim().toLowerCase());
    }
    if (!user) throw new HttpError(401, "Sign in to do that.");
    const phone = normalizePhone(body.phone);
    if (!phone) throw new HttpError(400, "Enter a valid Ghana phone number.");
    // Re-authenticate with the current password before changing the recovery number.
    const probe = await createSession(syntheticEmail(user.username), body.password).catch(() => null);
    if (!probe) throw new HttpError(401, "That password doesn't match.");
    await deleteSession(probe).catch(() => undefined);
    const other = await getUserByPhone(phone);
    if (other && other.$id !== user.$id) throw new HttpError(409, "That phone number is already registered.");
    await tables.users.update(user.$id, { phone, phone_verified: false } as never);
    await sendOtp(user.$id, phone, "verify_phone");
    return NextResponse.json({ ok: true, maskedPhone: maskPhone(phone) });
  } catch (e) {
    return errorResponse(e);
  }
}
