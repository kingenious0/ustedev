/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, errorResponse, HttpError } from "@/server/auth";
import { tables } from "@/server/appwrite";
import { Query } from "node-appwrite";

const addSchema = z.object({ name: z.string().trim().min(1).max(48) });

/**
 * Alias-name management (admin/founder). Adding activates a name for future
 * assignments; removing only deactivates it for new threads — existing
 * threads keep their stored alias snapshots forever.
 */
export async function POST(req: Request) {
  try {
    const admin = await requireAdmin();
    const { name } = addSchema.parse(await req.json());
    const clean = name.replace(/\s+/g, " ").replace(/^Anonymous\s+/i, "");
    const existing = await tables.aliasNames.list({ queries: (q: any) => [q.equal("name", clean), q.limit(1)] });
    if (existing.rows[0]) {
      await tables.aliasNames.update(existing.rows[0].$id, { is_active: true } as never);
      return NextResponse.json({ ok: true, name: clean, reactivated: true });
    }
    await tables.aliasNames.create({ name: clean, is_active: true, created_by: admin.$id } as never);
    return NextResponse.json({ ok: true, name: clean });
  } catch (e) {
    return errorResponse(e);
  }
}

const removeSchema = z.object({ name: z.string().trim().min(1).max(48) });
export async function DELETE(req: Request) {
  try {
    await requireAdmin();
    const { name } = removeSchema.parse(await req.json().catch(() => ({})));
    const clean = name.replace(/^Anonymous\s+/i, "");
    const rows = await tables.aliasNames.list({ queries: (q: any) => [q.equal("name", clean), Query.limit(1)] });
    const row = rows.rows[0];
    if (!row) throw new HttpError(404, "That name isn't in the list.");
    await tables.aliasNames.update(row.$id, { is_active: false } as never);
    return NextResponse.json({ ok: true, name: clean, deactivated: true });
  } catch (e) {
    return errorResponse(e);
  }
}
