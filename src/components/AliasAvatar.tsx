import { COMMUNITY_PALETTE } from "@/lib/communities";
import { aliasArt, aliasSvgSrc, aliasInitial } from "@/lib/alias-display";

/**
 * Alias avatar: the matching food illustration when one exists, else the
 * coloured circle with the alias initial. A pure function of the alias NAME
 * (never user data). `withName` marks it decorative when the name is beside it.
 */
export function AliasAvatar({ aliasName, colorIndex, size = 32, withName = false }: { aliasName: string; colorIndex: number; size?: number; withName?: boolean }) {
  const art = aliasArt(aliasName);
  if (art) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- static 64px SVG art, dimensions pinned
      <img
        src={aliasSvgSrc(art)}
        width={size}
        height={size}
        alt={withName ? "" : aliasName}
        loading="lazy"
        decoding="async"
        className="shrink-0 rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  const color = COMMUNITY_PALETTE[((colorIndex % 8) + 8) % 8];
  return (
    <span
      aria-hidden={withName ? "true" : undefined}
      role={withName ? undefined : "img"}
      aria-label={withName ? undefined : aliasName}
      className="shrink-0 rounded-full grid place-items-center font-semibold text-on-accent"
      style={{ width: size, height: size, background: color, fontSize: Math.round(size * 0.42) }}
    >
      {aliasInitial(aliasName)}
    </span>
  );
}
