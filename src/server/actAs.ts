/* eslint-disable @typescript-eslint/no-explicit-any */
import { cookies } from "next/headers";
import { tables } from "./appwrite";
import { HttpError } from "./auth";
import type { Users } from "./generated/appwrite/types";

/**
 * Admin Account Switcher support. The founder/admin can act as manual
 * persona accounts (or like-only bots, vote-only) without changing the
 * real auth session. The session user stays the authority: overrides are
 * rejected for anyone who is not admin/founder, and every impersonated
 * action is written to impersonation_logs.
 */

export const ACT_AS_COOKIE = "ustedev_act_as";

export function canActAs(viewer: Users | null | undefined): boolean {
  return !!viewer && (viewer.role === "admin" || !!viewer.is_founder);
}

/** Cookie-selected actor id (validated elsewhere); empty when not switching. */
export async function selectedActorId(): Promise<string> {
  const store = await cookies();
  return store.get(ACT_AS_COOKIE)?.value ?? "";
}

/**
 * Resolve the actor for an action. `requestedActorId` comes from the request
 * body (optional); without it the cookie selection applies. Falls back to the
 * viewer whenever no valid override exists.
 */
export async function resolveActor(
  viewer: Users,
  requestedActorId: string | null | undefined,
  action: "post" | "comment" | "vote",
): Promise<{ actor: Users; isOverride: boolean }> {
  const wanted = (requestedActorId ?? "").trim() || (await selectedActorId());
  if (!wanted || wanted === viewer.$id) return { actor: viewer, isOverride: false };
  if (!canActAs(viewer)) throw new HttpError(403, "Only admins can act as another account.");
  const actor = await tables.users.get(wanted).catch(() => null);
  if (!actor) throw new HttpError(404, "That account doesn't exist.");
  const isBot = !!(actor as any).is_bot;
  const isManualPersona = !!(actor as any).is_manual_persona;
  if (!isBot && !isManualPersona) throw new HttpError(403, "You can only act as a manual persona or a like-only bot.");
  if (isBot && action !== "vote") throw new HttpError(403, "Like-only bots can vote but never post or comment.");
  return { actor: actor as unknown as Users, isOverride: true };
}

/** Append one audit row for an impersonated action (never blocks the action on failure). */
export async function logImpersonation(impersonatedBy: string, actorId: string, action: string, targetId: string, detail = ""): Promise<void> {
  await tables.impersonationLogs.create({
    impersonated_by: impersonatedBy, actor_id: actorId, action, target_id: targetId, detail: detail.slice(0, 250),
  } as never).catch(() => undefined);
}
