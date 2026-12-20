import { z } from "zod";

export const USERNAME_RE = /^[a-z0-9_]{3,20}$/;
/** Any index number: 1–15 digits (non-USTED students included). The USTED *verified* format below is stricter and never gates signup. */
export const STUDENT_ID_RE = /^\d{1,15}$/;

/** USTED/AAMUSTED index format: 10 digits, first digit 5/7/8, digits 2–3 = admission year 23–26. Format-only trust signal — never a signup gate. */
export const USTED_STUDENT_ID_RE = /^[578](?:23|24|25|26)\d{7}$/;
export function isUstedStudentIdFormat(value: string): boolean {
  return USTED_STUDENT_ID_RE.test(value.trim());
}

export function passwordRules(pw: string) {
  return {
    length: pw.length >= 8,
    number: /\d/.test(pw),
    symbol: /[^a-zA-Z0-9]/.test(pw),
  };
}
export function passwordValid(pw: string) {
  const r = passwordRules(pw);
  return r.length && r.number && r.symbol;
}

/** Normalize a Ghanaian phone input to E.164 (+233...). Returns null when invalid. */
export function normalizePhone(input: string): string | null {
  const raw = input.trim().replace(/[\s-]/g, "");
  let digits: string | null = null;
  if (raw.startsWith("+233")) digits = raw.slice(1);
  else if (raw.startsWith("233")) digits = raw;
  else if (raw.startsWith("0") && raw.length === 10) digits = "233" + raw.slice(1);
  else return null;
  return /^233\d{9}$/.test(digits) ? `+${digits}` : null;
}

export const signupSchema = z.object({
  username: z.string().transform((s) => s.trim().toLowerCase()).pipe(z.string().regex(USERNAME_RE, "3–20 characters: lowercase letters, numbers, underscore.")),
  student_id: z.string().regex(STUDENT_ID_RE, "Index number must be 1–15 digits."),
  password: z.string().refine(passwordValid, "8+ chars, 1 number, 1 symbol."),
});
export const loginSchema = z.object({
  identifier: z.string().trim().min(1),
  password: z.string().min(1),
});
export const postSchema = z.object({
  type: z.enum(["project", "discussion", "post", "poll", "question"]),
  is_anonymous: z.boolean().default(true),
  poll_options: z.array(z.string().trim().min(1).max(80)).max(4).default([]),
  title: z.string().trim().max(256).default(""),
  body: z.string().trim().max(10000).default(""),
  community_slug: z.string().trim().max(64).default(""),
  tech_stack: z.array(z.string().trim().min(1).max(64)).max(12).default([]),
  repo_url: z.string().trim().max(512).default(""),
  live_url: z.string().trim().max(512).default(""),
  link_url: z.string().trim().max(512).default(""),
  looking_for: z.string().trim().max(256).default(""),
  collab_intent: z.enum(["none", "seeking_teammates", "seeking_team"]).default("none"),
  compensation: z.enum(["learning", "paid"]).default("learning"),
  is_open_to_collab: z.boolean().default(false),
  status: z.enum(["shipped", "in_progress", "abandoned"]).nullable().default(null),
  attachment_ids: z.array(z.string()).max(5).default([]),
});
export const secretSchema = z.object({
  body: z.string().trim().min(1).max(4000),
  attachment_ids: z.array(z.string()).max(5).default([]),
});
export const commentSchema = z.object({
  target_id: z.string().min(1),
  target_type: z.enum(["post", "secret"]),
  body: z.string().trim().min(1).max(4000),
  parent_id: z.string().default(""),
  post_as_me: z.boolean().default(false),
  confirm_op_reveal: z.boolean().default(false),
});
export const voteSchema = z.object({
  target_id: z.string().min(1),
  target_type: z.enum(["post", "secret", "comment"]),
  // Upvote-only: downvotes were removed from the product.
  value: z.literal(1).default(1),
  allow_downvote: z.boolean().default(false),
  poll_option: z.number().int().min(0).max(3).nullable().optional(),
});
export const REPORT_REASONS = ["Cruelty", "Targeted harassment", "Doxxing", "Spam", "Off-topic", "Other"] as const;
export const reportSchema = z.object({
  target_id: z.string().min(1),
  target_type: z.enum(["post", "secret", "comment"]),
  reason: z.enum(REPORT_REASONS),
  note: z.string().trim().max(1000).default(""),
});
