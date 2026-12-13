/** Shared @mention parsing utilities (pure string logic, no React). */

export interface MentionPart {
  type: "text" | "mention";
  value: string;
  username?: string;
}

/** Split raw text into plain-text and @mention parts. Mentions: @ + 3–20 chars [a-z0-9_], word-boundary start. */
export function splitMentions(text: string): MentionPart[] {
  const parts: MentionPart[] = [];
  const re = /(^|[^a-z0-9_@])@([a-z0-9_]{3,20})\b/gi;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const start = m.index + m[1].length;
    if (start > last) parts.push({ type: "text", value: text.slice(last, start) });
    parts.push({ type: "mention", value: m[0].slice(m[1].length), username: m[2].toLowerCase() });
    last = start + m[2].length + 1;
  }
  if (last < text.length) parts.push({ type: "text", value: text.slice(last) });
  return parts;
}

/** All mentioned usernames (lowercase, de-duped, order preserved). */
export function findMentions(text: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of splitMentions(text)) {
    if (part.type === "mention" && part.username && !seen.has(part.username)) {
      seen.add(part.username);
      out.push(part.username);
    }
  }
  return out;
}
