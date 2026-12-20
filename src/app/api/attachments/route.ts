import { NextResponse } from "next/server";
import { requireActiveUser, errorResponse, HttpError } from "@/server/auth";
import { uploadAttachment } from "@/server/services";
import { resolveActor } from "@/server/actAs";
import { ATTACHMENT_CONFIG } from "@/lib/attachment-config";

export async function POST(req: Request) {
  try {
    const sessionUser = await requireActiveUser();
    // Uploads belong to the effective poster (Admin switcher persona), so
    // the row's uploader matches the post author even while impersonating.
    const { actor: user } = await resolveActor(sessionUser, null, "post");
    const form = await req.formData();
    const secret = form.get("secret") === "1";
    const files = form.getAll("files").filter((f): f is File => f instanceof File);
    if (files.length === 0) throw new HttpError(400, "No files provided.");
    if (files.length > ATTACHMENT_CONFIG.maxFilesPerPost) {
      throw new HttpError(400, `Up to ${ATTACHMENT_CONFIG.maxFilesPerPost} attachments per post.`);
    }
    // Parallel: re-encode + store all files at once instead of one-by-one.
    const rows = await Promise.all(files.map((file) => uploadAttachment(user, file, { secret })));
    const uploaded = rows.map((row) => ({ id: row.$id, file_id: row.file_id, name: row.name, mime: row.mime, size: row.size, kind: row.kind }));
    return NextResponse.json({ attachments: uploaded });
  } catch (e) {
    return errorResponse(e);
  }
}
