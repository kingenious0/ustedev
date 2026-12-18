/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { reportSchema } from "@/lib/validation";
import { requireActiveUser, errorResponse } from "@/server/auth";
import { tables } from "@/server/appwrite";
import { assertAccountRateLimit, maybeAutoHideTarget } from "@/server/services";

export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    await assertAccountRateLimit(user, "reports");
    const body = reportSchema.parse(await req.json());
    const targetType = (body.target_type === "secret" ? "post" : body.target_type) as "post" | "comment";

    // One pending report per user per target — auto-hide counts *distinct* reporters.
    const existing = await tables.reports.list({
      queries: (q: any) => [q.equal("reporter_id", user.$id), q.equal("target_type", targetType), q.equal("target_id", body.target_id), q.equal("status", "pending"), q.limit(1)],
    }).catch(() => null);
    const existingRow = (existing as any)?.rows?.[0];
    if (existingRow) return NextResponse.json({ id: existingRow.$id, already: true });

    const report = await tables.reports.create({
      reporter_id: user.$id,
      target_id: body.target_id,
      target_type: targetType as never,
      reason: body.reason,
      note: body.note,
      status: "pending" as never,
      action: "",
      moderator_note: "",
      reviewed_by: "",
    } as never);
    const hidden = await maybeAutoHideTarget(targetType, body.target_id).catch(() => false);
    return NextResponse.json({ id: report.$id, hidden });
  } catch (e) {
    return errorResponse(e);
  }
}
