import { NextResponse } from "next/server";
import { requireActiveUser, errorResponse, HttpError } from "@/server/auth";
import { uploadAttachment } from "@/server/services";
import { ATTACHMENT_CONFIG } from "@/lib/attachment-config";

export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    const form = await req.formData();
    const secret = form.get("secret") === "1";
    const files = form.getAll("files").filter((f): f is File => f instanceof File);
    if (files.length === 0) throw new HttpError(400, "No files provided.");
    if (files.length > ATTACHMENT_CONFIG.maxFilesPerPost) {
      throw new HttpError(400, `Up to ${ATTACHMENT_CONFIG.maxFilesPerPost} attachments per post.`);
    }
    const uploaded = [];
    for (const file of files) {
      const row = await uploadAttachment(user, file, { secret });
      uploaded.push({ id: row.$id, file_id: row.file_id, name: row.name, mime: row.mime, size: row.size, kind: row.kind });
    }
    return NextResponse.json({ attachments: uploaded });
  } catch (e) {
    return errorResponse(e);
  }
}
