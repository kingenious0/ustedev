import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveUser, errorResponse } from "@/server/auth";
import { tables } from "@/server/appwrite";

const schema = z.object({ provider: z.enum(["github", "google"]).default("github") });

/** Unlink an OAuth provider from the signed-in profile (future sign-ins start fresh onboarding). */
export async function DELETE(req: Request) {
  try {
    const user = await requireActiveUser();
    const { provider } = schema.parse(await req.json().catch(() => ({})));
    const patch = provider === "google" ? { linked_google_account_id: "" } : { linked_github_account_id: "" };
    await tables.users.update(user.$id, patch as never);
    return NextResponse.json({ ok: true, provider });
  } catch (e) {
    return errorResponse(e);
  }
}
