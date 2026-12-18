/* eslint-disable @typescript-eslint/no-explicit-any */
import { randomInt } from "node:crypto";
import { tables } from "./appwrite";

/**
 * Per-thread anonymous aliases ("Anonymous Kenkey").
 * Random assignment via crypto RNG — never derived from user/post ids,
 * so nobody can recompute who is who. The user↔alias mapping itself is
 * sealed (sealed_thread_aliases, server-only). Display snapshots are
 * plain strings on sealed rows + comment rows, so editing the name
 * list later never changes existing threads.
 */

// Fallback if the alias_names table is unreachable (table is seeded by migration).
const FALLBACK_NAMES = ["Kenkey", "Waakye", "Shito", "Kelewele", "Banku", "Jollof", "Fufu", "Gari Soakings", "Red Red", "Brukina"];

export async function getActiveAliasNames(): Promise<string[]> {
  try {
    const res = await tables.aliasNames.list({
      queries: (q: any) => [q.equal("is_active", true), q.limit(500)],
    });
    const names = res.rows.map((r: any) => String(r.name || "")).filter(Boolean);
    return names.length ? names : FALLBACK_NAMES;
  } catch {
    return FALLBACK_NAMES;
  }
}

function fullName(name: string): string {
  return name.startsWith("Anonymous ") ? name : `Anonymous ${name}`;
}

/** Colour index 0-7 from the *public* name only (hash of the food name, never identity). */
export function aliasColorIndex(aliasName: string): number {
  let h = 0;
  for (let i = 0; i < aliasName.length; i++) h = (h * 31 + aliasName.charCodeAt(i)) >>> 0;
  return h % 8;
}

export function aliasInitial(aliasName: string): string {
  const bare = aliasName.replace(/^Anonymous\s+/i, "");
  return (bare[0] || "A").toUpperCase();
}

/** The user's existing alias in this thread, or null. Sealed mapping — server code only. */
export async function findThreadAlias(threadPostId: string, userId: string): Promise<string | null> {
  const res = await tables.sealedThreadAliases.list({
    queries: (q: any) => [q.equal("thread_post_id", threadPostId), q.equal("user_id", userId), q.limit(1)],
  }).catch(() => null);
  const row = (res as any)?.rows?.[0];
  return row ? String(row.alias_name) : null;
}

/**
 * Get-or-assign this user's alias in this thread. Cryptographically random
 * pick excluding names already used in the thread; numeric suffixes when
 * the active list is exhausted. Stable for the life of the thread.
 */
export async function aliasFor(threadPostId: string, userId: string): Promise<string> {
  const existing = await findThreadAlias(threadPostId, userId);
  if (existing) return existing;

  const [names, usedRes] = await Promise.all([
    getActiveAliasNames(),
    tables.sealedThreadAliases.list({
      queries: (q: any) => [q.equal("thread_post_id", threadPostId), q.limit(500)],
    }).catch(() => ({ rows: [] as any[] })),
  ]);
  const used = new Set((usedRes.rows || []).map((r: any) => String(r.alias_name)));

  for (let attempt = 0; attempt < 8; attempt++) {
    const free = names.filter((n) => !used.has(fullName(n)));
    let alias: string;
    if (free.length) {
      alias = fullName(free[randomInt(free.length)]);
    } else {
      const base = fullName(names[randomInt(names.length)]);
      let n = 2;
      while (used.has(`${base} ${n}`)) n++;
      alias = `${base} ${n}`;
    }
    try {
      await tables.sealedThreadAliases.create({
        thread_post_id: threadPostId, user_id: userId, alias_name: alias,
      } as never);
      return alias;
    } catch {
      // Unique-index race with a concurrent first comment: re-read ours.
      const raced = await findThreadAlias(threadPostId, userId);
      if (raced) return raced;
    }
  }
  // Extremely unlikely fallback: suffix loop with fresh randomness.
  const base = fullName(names[randomInt(names.length)]);
  return `${base} ${randomInt(100000, 999999)}`;
}
