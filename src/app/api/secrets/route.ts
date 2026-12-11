import { NextResponse } from "next/server";
import { secretSchema } from "@/lib/validation";
import { requireActiveUser, errorResponse } from "@/server/auth";
import { tables } from "@/server/appwrite";
import { bumpPostCount } from "@/server/services";

export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    const body = secretSchema.parse(await req.json());
    const secret = await tables.secrets.create({
      author_id: user.$id, // never serialized to non-admin clients
      body: body.body,
      upvotes: 0,
      comment_count: 0,
      is_removed: false,
    } as never);
    await bumpPostCount(user.$id);
    return NextResponse.json({ id: secret.$id });
  } catch (e) {
    return errorResponse(e);
  }
}
