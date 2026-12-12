import { createHash, randomInt } from "node:crypto";
import { tables } from "./appwrite";
import { getUserById } from "./repos";
import { checkRateLimit } from "./ratelimit";

/** Swap this implementation for a real SMS provider (Arkesel, Twilio, ...) in production. */
export interface SmsProvider {
  send(phoneE164: string, message: string): Promise<void>;
}
const devProvider: SmsProvider = {
  async send(phone, message) {
    // Dev-only: code goes to the server log, never into an API response.
    console.log(`[dev-sms] to ${phone}: ${message}`);
  },
};
export function getSmsProvider(): SmsProvider {
  return devProvider;
}

function hashCode(phone: string, code: string): string {
  return createHash("sha256").update(`${phone}:${code}`).digest("hex");
}

export async function sendOtp(userId: string, phone: string, purpose: "verify_phone" | "reset_password"): Promise<boolean> {
  const allowed = await checkRateLimit(`otp:${userId}:${purpose}`, 3, 600);
  if (!allowed) return false;
  const code = String(randomInt(0, 1000000)).padStart(6, "0");
  // invalidate previous unconsumed codes for this user+purpose
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const prev = await tables.otpCodes.list({ queries: (q: any) => [q.equal("user_id", userId), q.equal("purpose", purpose), q.equal("consumed", false), q.limit(20)] });
  for (const row of prev.rows) {
    await tables.otpCodes.update(row.$id, { consumed: true } as never).catch(() => undefined);
  }
  await tables.otpCodes.create({
    user_id: userId,
    phone,
    purpose: purpose as never,
    code_hash: hashCode(phone, code),
    expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    attempts: 0,
    consumed: false,
  } as never);
  await getSmsProvider().send(phone, `Ustedev code: ${code}. It expires in 10 minutes.`);
  return true;
}

export async function verifyOtp(userId: string, phone: string, purpose: "verify_phone" | "reset_password", code: string): Promise<boolean> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res = await tables.otpCodes.list({ queries: (q: any) => [q.equal("user_id", userId), q.equal("purpose", purpose), q.equal("consumed", false), q.orderDesc("$createdAt"), q.limit(1)] });
  const row = res.rows[0];
  if (!row) return false;
  if ((row.attempts ?? 0) >= 5) return false;
  if (new Date(row.expires_at).getTime() < Date.now()) return false;
  if (row.code_hash === hashCode(phone, code.trim())) {
    await tables.otpCodes.update(row.$id, { consumed: true } as never);
    return true;
  }
  await tables.otpCodes.update(row.$id, { attempts: (row.attempts ?? 0) + 1 } as never);
  return false;
}

export function maskPhone(phone: string): string {
  if (phone.length < 6) return phone;
  return `${phone.slice(0, 5)} *** **${phone.slice(-2)}`;
}

export async function phoneVerified(userId: string): Promise<boolean> {
  const user = await getUserById(userId);
  if (!user) return false;
  if (!user.phone) return true; // grandfathered legacy accounts
  return !!user.phone_verified;
}
