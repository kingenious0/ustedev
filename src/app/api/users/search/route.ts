import { NextResponse } from "next/server";
import { requireActiveUser, errorResponse } from "@/server/auth";
import { searchUsers } from "@/server/repos";

export async function GET(req: Request) {
  try {
    await requireActiveUser();
    const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
    if (q.length < 1) return NextResponse.json({ users: [] });
    const rows = await searchUsers(q);
    return NextResponse.json({
      users: rows.slice(0, 6).map((u) => ({ id: u.$id, username: u.username, avatar_url: u.avatar_url ?? "" })),
    });
  } catch (e) {
    return errorResponse(e);
  }
}
