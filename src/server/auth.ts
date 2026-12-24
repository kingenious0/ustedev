import { randomBytes, createHash } from "crypto";
import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { ENDPOINT, PROJECT_ID } from "./appwrite";
import { getUserById, findActiveBan, getUserByUsername, getUserByStudentId } from "./repos";
import { getUserRisk, isRiskBanned } from "./sealed";
import type { Users } from "./generated/appwrite/types";

export const SESSION_COOKIE = "ustedev_session";
const API_KEY = process.env.APPWRITE_API_KEY ?? "";

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
export function errorResponse(e: unknown): NextResponse {
  if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
  console.error(e);
  return NextResponse.json({ error: "Something broke on our side." }, { status: 500 });
}

export function syntheticEmail(username: string): string {
  return `${username.toLowerCase()}@ustedev.internal`;
}

async function accountFetch(path: string, init: RequestInit = {}, session?: string, withKey = false) {
  const headers: Record<string, string> = {
    "content-type": "application/json",
    "x-appwrite-project": PROJECT_ID,
  };
  if (withKey) headers["x-appwrite-key"] = API_KEY;
  if (session) headers["x-appwrite-session"] = session;
  const res = await fetch(`${ENDPOINT}${path}`, { ...init, headers: { ...headers, ...(init.headers as object) } });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data: data as Record<string, unknown> & { secret?: string; $id?: string; message?: string } };
}

export async function createAppwriteAccount(userId: string, email: string, password: string, name: string) {
  const { status, data } = await accountFetch("/account", {
    method: "POST",
    body: JSON.stringify({ userId: "unique()", email, password, name }),
  });
  if (status >= 300) throw new HttpError(status === 409 ? 409 : 400, "That username is taken.");
  return data; // has $id (the new Appwrite user id) when userId was "unique()" we instead pass real id below
}

export async function createAppwriteAccountWithId(userId: string, email: string, password: string, name: string) {
  const { status, data } = await accountFetch("/account", {
    method: "POST",
    body: JSON.stringify({ userId, email, password, name }),
  });
  if (status >= 300) throw new HttpError(409, "That username is taken.");
  return data;
}

export async function createSession(email: string, password: string): Promise<string> {
  const { status, data } = await accountFetch(
    "/account/sessions/email",
    { method: "POST", body: JSON.stringify({ email, password }) },
    undefined,
    true,
  );
  if (status >= 300 || !data.secret) throw new HttpError(401, "Those details don't match.");
  return data.secret;
}

export async function getAccount(session: string) {
  const { status, data } = await accountFetch("/account", {}, session);
  if (status >= 300 || !data.$id) return null;
  return data;
}

export async function deleteSession(session: string) {
  await accountFetch("/account/sessions/current", { method: "DELETE" }, session).catch(() => undefined);
}

/** Share the session across ustedev.tech and www.ustedev.tech (apex 308s to www). */
async function sessionCookieDomain(): Promise<string | undefined> {
  try {
    const host = (await headers()).get("host") ?? "";
    if (host === "ustedev.tech" || host.endsWith(".ustedev.tech")) return ".ustedev.tech";
  } catch { /* headers unavailable */ }
  return undefined;
}

export async function setSessionCookie(secret: string) {
  const store = await cookies();
  const domain = await sessionCookieDomain();
  store.set(SESSION_COOKIE, secret, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    secure: process.env.NODE_ENV === "production",
    ...(domain ? { domain } : {}),
  });
}
export async function clearSessionCookie() {
  const store = await cookies();
  const domain = await sessionCookieDomain();
  if (domain) {
    store.set(SESSION_COOKIE, "", { path: "/", domain, expires: new Date(0), maxAge: 0 });
  }
  store.delete(SESSION_COOKIE);
}
export const GUEST_POLL_COOKIE = "ustedev_poll_voter";
const GUEST_POLL_RE = /^guest:[a-f0-9]{32}$/;

/**
 * Anonymous poll voter token (signed-out voting). Random per browser, stored
 * httpOnly; votes are recorded server-side under this token only — no account,
 * no identity. One vote per token per poll (changeable), so counts stay honest
 * for returning guests. Clearing cookies / private mode mints a new token.
 */
export function isGuestPollVoterId(v: string | null | undefined): boolean {
  return !!v && GUEST_POLL_RE.test(v);
}

export async function getGuestPollVoterId(): Promise<string | null> {
  try {
    const v = (await cookies()).get(GUEST_POLL_COOKIE)?.value ?? null;
    return isGuestPollVoterId(v) ? v : null;
  } catch { return null; }
}

/** Existing guest token, or a freshly minted one (cookie set on the response store). */
export async function ensureGuestPollVoterId(): Promise<string> {
  const existing = await getGuestPollVoterId();
  if (existing) return existing;
  const token = `guest:${randomBytes(16).toString("hex")}`;
  const store = await cookies();
  const domain = await sessionCookieDomain();
  store.set(GUEST_POLL_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    secure: process.env.NODE_ENV === "production",
    ...(domain ? { domain } : {}),
  });
  return token;
}

/** Short hash of a client IP for rate-limit keys (raw IPs never stored). */
export function hashIpForRateLimit(ip: string): string {
  return createHash("sha256").update(ip || "unknown").digest("hex").slice(0, 16);
}

export async function getSessionSecret(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}

/** Current users-collection document for this request's session, or null. */
export async function getCurrentUser(): Promise<Users | null> {
  const secret = await getSessionSecret();
  if (!secret) return null;
  const account = await getAccount(secret);
  if (!account?.$id) return null;
  return getUserById(account.$id);
}

export async function requireUser(): Promise<Users> {
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, "Sign in to do that.");
  return user;
}
export async function requireActiveUser(): Promise<Users> {
  const user = await requireUser();
  const ban = await findActiveBan(user.$id);
  if (ban) throw new HttpError(403, "This account is banned.");
  const risk = await getUserRisk(user.$id).catch(() => ({ strikes: 0, banned_until: "" }));
  if (isRiskBanned(risk)) throw new HttpError(403, "This account is temporarily banned for repeated rule breaks.");
  return user;
}
export async function requireAdmin(): Promise<Users> {
  const user = await requireUser();
  if (user.role !== "admin") throw new HttpError(403, "Admins only.");
  return user;
}

/** Resolve a sign-in identifier (username or 10-digit index number) to a users row. */
export async function resolveIdentifier(identifier: string): Promise<Users | null> {
  const id = identifier.trim();
  if (/^\d{10}$/.test(id)) return getUserByStudentId(id);
  return getUserByUsername(id.toLowerCase());
}

export function isAdmin(user: Users | null | undefined): boolean {
  return !!user && user.role === "admin";
}

export { getUserByUsername };
