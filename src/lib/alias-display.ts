import ALIAS_AVATARS from "./alias-avatars.json";

/**
 * Pure alias display helpers (client-safe: no server imports).
 * The avatar is a pure function of the alias NAME string — never of user data.
 */

export interface AliasArt { name: string; slug: string; background: string }

const ART_BY_NAME = new Map<string, AliasArt>(
  (ALIAS_AVATARS as AliasArt[]).map((a) => [a.name.trim().toLowerCase(), a]),
);

export function aliasBareName(aliasName: string): string {
  return aliasName.replace(/^Anonymous\s+/i, "").trim();
}

/** Illustration for an alias ("Anonymous Kenkey" → kenkey), or null when there is none. */
export function aliasArt(aliasName: string): AliasArt | null {
  return ART_BY_NAME.get(aliasBareName(aliasName).toLowerCase()) ?? null;
}

export function aliasSvgSrc(art: AliasArt): string {
  return `/alias-avatars/${art.slug}.svg`;
}

/** Colour index 0-7 from the public name only (hash of the food name, never identity). */
export function aliasColorIndex(aliasName: string): number {
  let h = 0;
  const bare = aliasBareName(aliasName);
  for (let i = 0; i < bare.length; i++) h = (h * 31 + bare.charCodeAt(i)) >>> 0;
  return h % 8;
}

export function aliasInitial(aliasName: string): string {
  return (aliasBareName(aliasName)[0] || "A").toUpperCase();
}
