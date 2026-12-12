export type TedVariant = "default" | "shipped" | "thinking" | "bug" | "secret";

const COLORS: Record<TedVariant, string> = {
  default: "#f0b43c",
  shipped: "#5fd3a4",
  thinking: "#f0b43c",
  bug: "#ff9d90",
  secret: "#c4a8ff",
};
const INK = "#17130a";

function Face({ variant }: { variant: TedVariant }) {
  if (variant === "shipped") {
    return (
      <g stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none">
        <path d="M20 30q4-5.5 8 0" />
        <path d="M36 30q4-5.5 8 0" />
        <path d="M25 34a7 7 0 0 0 14 0z" fill={INK} stroke="none" />
      </g>
    );
  }
  if (variant === "thinking") {
    return (
      <g>
        <circle cx={25} cy={28} r={2.6} fill={INK} />
        <circle cx={39} cy={28} r={2.6} fill={INK} />
        <path d="M27 38.5h10" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      </g>
    );
  }
  if (variant === "bug") {
    return (
      <g stroke={INK} strokeWidth={2.8} strokeLinecap="round" fill="none">
        <path d="M21.5 24.5l6 6M27.5 24.5l-6 6" />
        <path d="M36.5 24.5l6 6M42.5 24.5l-6 6" />
        <path d="M25 38.5q3.5-3.5 7 0t7 0" />
      </g>
    );
  }
  if (variant === "secret") {
    return (
      <g>
        <circle cx={25} cy={27} r={2.8} fill={INK} />
        <circle cx={39} cy={27} r={2.8} fill={INK} />
        <circle cx={32} cy={37} r={2.8} fill="none" stroke={INK} strokeWidth={2.6} />
      </g>
    );
  }
  // default
  return (
    <g>
      <circle cx={25} cy={28} r={3.1} fill={INK} />
      <circle cx={39} cy={28} r={3.1} fill={INK} />
      <circle cx={26.1} cy={26.9} r={1} fill="#fff" />
      <circle cx={40.1} cy={26.9} r={1} fill="#fff" />
      <path d="M25.5 33.5q6.5 6.5 13 0" stroke={INK} strokeWidth={3.2} strokeLinecap="round" fill="none" />
    </g>
  );
}

/** Ted — the UsteDev mascot. One character, many moments. */
export function Ted({ variant = "default", size = 40, className }: { variant?: TedVariant; size?: number; className?: string }) {
  const color = COLORS[variant];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label={`Ted, ${variant}`}
      style={{ flexShrink: 0 }}
    >
      {/* cursor antenna */}
      <path d="M40 15L45 7" stroke={color} strokeWidth={4} strokeLinecap="round" fill="none" />
      <path d="M44 1l8 5.5-4.6 1.2 1.7 4.4-2.6 1-1.5-4.3L41.8 12z" fill={color} />
      {/* bubble head */}
      <path
        d="M32 12c11.6 0 21 7.6 21 17s-9.4 17-21 17c-2.6 0-5.1-.4-7.4-1.1L15 53l1-8.6C12.4 41.6 11 35.6 11 29c0-9.4 9.4-17 21-17z"
        fill={color}
      />
      <Face variant={variant} />
    </svg>
  );
}

/** Header/auth lockup: Ted mark + wordmark. */
export function TedLogo({ size = 30, textSize = 17 }: { size?: number; textSize?: number }) {
  return (
    <span className="inline-flex items-center gap-[9px]">
      <Ted variant="default" size={size} />
      <span className="font-semibold tracking-[-0.02em] text-tx-strong" style={{ fontSize: textSize, lineHeight: 1 }}>
        UsteDev
      </span>
    </span>
  );
}
