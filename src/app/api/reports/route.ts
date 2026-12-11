import { NextResponse } from "next/server";
import { reportSchema } from "@/lib/validation";
import { requireActiveUser, errorResponse } from "@/server/auth";
import { tables } from "@/server/appwrite";

export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    const body = reportSchema.parse(await req.json());
    const report = await tables.reports.create({
      reporter_id: user.$id,
      target_id: body.target_id,
      target_type: body.target_type as never,
      reason: body.reason,
      note: body.note,
      status: "pending" as never,
      action: "",
      moderator_note: "",
      reviewed_by: "",
    } as never);
    return NextResponse.json({ id: report.$id });
  } catch (e) {
    return errorResponse(e);
  }
}
