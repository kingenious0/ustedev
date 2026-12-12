import { NextResponse } from "next/server";
import { requireActiveUser, errorResponse } from "@/server/auth";
import { listNotifications } from "@/server/repos";
import { tables } from "@/server/appwrite";

export async function GET() {
  try {
    const user = await requireActiveUser();
    const res = await listNotifications(user.$id);
    return NextResponse.json({ notifications: res.rows });
  } catch (e) {
    return errorResponse(e);
  }
}

export async function POST() {
  try {
    const user = await requireActiveUser();
    const res = await listNotifications(user.$id, true);
    for (const n of res.rows) {
      await tables.notifications.update(n.$id, { is_read: true } as never).catch(() => undefined);
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
