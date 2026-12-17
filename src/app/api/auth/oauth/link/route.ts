import { NextResponse } from "next/server";
import { requireActiveUser, errorResponse } from "@/server/auth";
import { tables } from "@/server/appwrite";

/** Unlink GitHub from the signed-in profile (future GitHub sign-ins will start fresh onboarding). */
export async function DELETE() {
  try {
    const user = await requireActiveUser();
    await tables.users.update(user.$id, { linked_github_account_id: "" } as never);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
