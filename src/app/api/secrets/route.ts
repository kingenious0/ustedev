import { NextResponse } from "next/server";
import { after } from "next/server";
import { secretSchema } from "@/lib/validation";
import { requireActiveUser, errorResponse } from "@/server/auth";
import { tables } from "@/server/appwrite";
import { bumpPostCount, linkAttachments, notifyMentions, notifySecretPosted } from "@/server/services";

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
    await linkAttachments(user, "secret", secret.$id, body.attachment_ids);
    await bumpPostCount(user.$id);
    await notifyMentions(user, [body.body], "secret", secret.$id, body.body);
    after(() => notifySecretPosted(user, secret.$id, body.body));
    return NextResponse.json({ id: secret.$id });
  } catch (e) {
    return errorResponse(e);
  }
}
