import { z } from "zod";

export const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;
export const STUDENT_ID_RE = /^\d{7}$/;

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

export const signupSchema = z.object({
  username: z.string().regex(USERNAME_RE, "3–20 characters: letters, numbers, underscore."),
  student_id: z.string().regex(STUDENT_ID_RE, "Student ID is 7 digits, e.g. 5100000."),
  password: z.string().refine(passwordValid, "8+ chars, 1 number, 1 symbol."),
});
export const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export const postSchema = z.object({
  type: z.enum(["project", "discussion"]),
  title: z.string().trim().min(1).max(256),
  body: z.string().trim().max(10000).default(""),
  community_slug: z.string().trim().max(64).default(""),
  tech_stack: z.array(z.string().trim().min(1).max(64)).max(12).default([]),
  repo_url: z.string().trim().max(512).default(""),
  live_url: z.string().trim().max(512).default(""),
  looking_for: z.string().trim().max(256).default(""),
  collab_intent: z.enum(["none", "seeking_teammates", "seeking_team"]).default("none"),
  is_open_to_collab: z.boolean().default(false),
  status: z.enum(["shipped", "in_progress", "abandoned"]).nullable().default(null),
});
export const secretSchema = z.object({ body: z.string().trim().min(1).max(4000) });
export const commentSchema = z.object({
  target_id: z.string().min(1),
  target_type: z.enum(["post", "secret"]),
  body: z.string().trim().min(1).max(4000),
  parent_id: z.string().default(""),
});
export const voteSchema = z.object({
  target_id: z.string().min(1),
  target_type: z.enum(["post", "secret"]),
  value: z.union([z.literal(1), z.literal(-1)]),
  allow_downvote: z.boolean().default(true),
});
export const REPORT_REASONS = ["Cruelty", "Targeted harassment", "Doxxing", "Spam", "Off-topic", "Other"] as const;
export const reportSchema = z.object({
  target_id: z.string().min(1),
  target_type: z.enum(["post", "secret", "comment"]),
  reason: z.enum(REPORT_REASONS),
  note: z.string().trim().max(1000).default(""),
});
