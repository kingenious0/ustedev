import { NextResponse } from "next/server";
import { deleteSession, clearSessionCookie, getSessionSecret } from "@/server/auth";

export async function POST() {
  const secret = await getSessionSecret();
  if (secret) await deleteSession(secret);
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
