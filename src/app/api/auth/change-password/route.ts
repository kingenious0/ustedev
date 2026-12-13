import { NextResponse } from "next/server";
import { z } from "zod";
import { passwordValid } from "@/lib/validation";
import {
  requireActiveUser, errorResponse, HttpError, createSession, deleteSession, syntheticEmail,
} from "@/server/auth";
import { usersAdmin } from "@/server/appwrite";

const schema = z.object({
  current_password: z.string().min(1),
  new_password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    const body = schema.parse(await req.json());
    if (!passwordValid(body.new_password)) {
      throw new HttpError(400, "Password needs 8+ characters, 1 number, 1 symbol.");
    }
    if (body.new_password === body.current_password) {
      throw new HttpError(400, "New password must be different from the current one.");
    }
    const probe = await createSession(syntheticEmail(user.username), body.current_password).catch(() => null);
    if (!probe) throw new HttpError(401, "That current password doesn't match.");
    await deleteSession(probe).catch(() => undefined);
    await usersAdmin.updatePassword({ userId: user.$id, password: body.new_password });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
