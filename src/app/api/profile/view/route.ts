import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { getCurrentUser, errorResponse, HttpError } from "@/server/auth";
import { getUserById } from "@/server/repos";
import { countProfileView } from "@/server/services";

const ANON_COOKIE = "ustedev_vid";
const schema = z.object({ profile_user_id: z.string().min(1).max(64) });

export async function POST(req: Request) {
  try {
    const { profile_user_id } = schema.parse(await req.json());
    const profileUser = await getUserById(profile_user_id);
    if (!profileUser) throw new HttpError(404, "That profile doesn't exist.");
    const user = await getCurrentUser().catch(() => null);
    let viewerKey = user?.$id ?? "";
    if (!viewerKey) {
      const store = await cookies();
      viewerKey = store.get(ANON_COOKIE)?.value ?? "";
      if (!viewerKey) {
        viewerKey = randomUUID();
        store.set(ANON_COOKIE, viewerKey, {
          httpOnly: true,
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 365,
          secure: process.env.NODE_ENV === "production",
        });
      }
    }
    const counted = await countProfileView(profileUser.$id, viewerKey);
    return NextResponse.json({ counted });
  } catch (e) {
    return errorResponse(e);
  }
}
