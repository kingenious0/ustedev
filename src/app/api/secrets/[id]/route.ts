import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveUser, errorResponse, HttpError } from "@/server/auth";
import { getSecret } from "@/server/repos";
import { tables } from "@/server/appwrite";

const patchSchema = z.object({ body: z.string().trim().min(1).max(4000) });

/** Author (or admin) edits their own secret. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireActiveUser();
    const { id } = await params;
    const secret = await getSecret(id);
    if (!secret || secret.is_removed) throw new HttpError(404, "That secret doesn't exist.");
    if (secret.author_id !== user.$id && user.role !== "admin") throw new HttpError(403, "That's not your secret.");
    const body = patchSchema.parse(await req.json());
    await tables.secrets.update(secret.$id, { body: body.body } as never);
    return NextResponse.json({ ok: true, id: secret.$id });
  } catch (e) {
    return errorResponse(e);
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireActiveUser();
    const { id } = await params;
    const secret = await getSecret(id);
    if (!secret || secret.is_removed) throw new HttpError(404, "That secret doesn't exist.");
    if (secret.author_id !== user.$id && user.role !== "admin") throw new HttpError(403, "That's not your secret.");
    await tables.secrets.update(secret.$id, { is_removed: true } as never);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
