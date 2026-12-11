import { NextResponse } from "next/server";
import { requireActiveUser, errorResponse, HttpError } from "@/server/auth";
import { uploadAvatar } from "@/server/services";

export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) throw new HttpError(400, "No image provided.");
    const url = await uploadAvatar(user, file);
    return NextResponse.json({ avatar_url: url });
  } catch (e) {
    return errorResponse(e);
  }
}
