import { NextResponse } from "next/server";
import { requireActiveUser, errorResponse, HttpError } from "@/server/auth";
import { uploadBanner, removeBanner } from "@/server/services";

export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) throw new HttpError(400, "No image provided.");
    const url = await uploadBanner(user, file);
    return NextResponse.json({ banner_url: url });
  } catch (e) {
    return errorResponse(e);
  }
}

export async function DELETE() {
  try {
    const user = await requireActiveUser();
    await removeBanner(user);
    return NextResponse.json({ banner_url: "" });
  } catch (e) {
    return errorResponse(e);
  }
}
