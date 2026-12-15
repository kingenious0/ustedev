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

export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    // Single mark-read (notification row click): { id }
    const body = (await req.json().catch(() => null)) as { id?: unknown } | null;
    if (body && typeof body.id === "string" && body.id) {
      const one = await tables.notifications.get(body.id).catch(() => null);
      if (one && one.recipient_id === user.$id && !one.is_read) {
        await tables.notifications.update(one.$id, { is_read: true } as never);
      }
      return NextResponse.json({ ok: true });
    }
    const res = await listNotifications(user.$id, true);
    for (const n of res.rows) {
      await tables.notifications.update(n.$id, { is_read: true } as never).catch(() => undefined);
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
