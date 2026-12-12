import { NextResponse } from "next/server";
import { tables, storage, ATTACHMENTS_BUCKET } from "@/server/appwrite";
import { errorResponse, HttpError } from "@/server/auth";

export async function GET(_req: Request, { params }: { params: Promise<{ fileId: string }> }) {
  try {
    const { fileId } = await params;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = await tables.attachments.list({ queries: (q: any) => [q.equal("file_id", fileId), q.limit(1)] });
    const row = res.rows[0];
    if (!row) throw new HttpError(404, "File not found.");
    const buf = await storage.getFileDownload({ bucketId: ATTACHMENTS_BUCKET, fileId: row.file_id });
    return new NextResponse(Buffer.from(buf as ArrayBuffer), {
      headers: {
        "content-type": row.mime || "application/octet-stream",
        "content-disposition": `inline; filename="${encodeURIComponent(row.name || "file")}"`,
        "cache-control": "private, max-age=3600",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (e) {
    return errorResponse(e);
  }
}
