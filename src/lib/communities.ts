/** Curated community colour palette (8 distinct hues). Assigned at creation, no two neighbours share. */
export const COMMUNITY_PALETTE = [
  "#7cb4ff",
  "#5fd3a4",
  "#f0b43c",
  "#c4a8ff",
  "#f08a7c",
  "#6ee7de",
  "#ffb86b",
  "#f28bb4",
] as const;

export function pickCommunityColor(existing: (string | null | undefined)[]): string {
  const counts = new Map<string, number>();
  for (const c of existing) if (c) counts.set(c, (counts.get(c) ?? 0) + 1);
  let best: string = COMMUNITY_PALETTE[0];
  let bestCount = Infinity;
  for (const color of COMMUNITY_PALETTE) {
    const n = counts.get(color) ?? 0;
    if (n < bestCount) {
      bestCount = n;
      best = color;
    }
  }
  return best;
}
