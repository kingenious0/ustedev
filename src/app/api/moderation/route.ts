import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, errorResponse } from "@/server/auth";
import { moderateReport } from "@/server/services";

const schema = z.object({
  report_id: z.string().min(1),
  action: z.enum(["dismiss", "remove", "ban"]),
  note: z.string().trim().max(1000).default(""),
});

export async function POST(req: Request) {
  try {
    const admin = await requireAdmin();
    const body = schema.parse(await req.json());
    await moderateReport(admin, body.report_id, body.action, body.note);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
