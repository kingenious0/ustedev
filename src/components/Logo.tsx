/** Small-size flat logo mark (brand favicon geometry) for badges and inline icons at 16px. */
export function LogoMarkSmall({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true" style={{ flexShrink: 0 }}>
      <g transform="translate(4.00 8.00) scale(1.0000) translate(-4 -6)">
        <g fill="#f0b43c">
          <rect x={4} y={6} width={56} height={40} rx={14} />
          <path d="M14 40L12 52L28 44Z" />
        </g>
        <path d="M19.5 15.5L31 26L19.5 36.5" fill="none" stroke="#17130a" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M36 37H48.5" fill="none" stroke="#17130a" strokeWidth={8} strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Official UsteDev logo mark: flat amber speech bubble with >_ prompt. Exact brand paths. */
export function LogoMark({ height = 32, className }: { height?: number; className?: string }) {
  const width = Math.round((height * 56) / 48);
  return (
    <svg width={width} height={height} viewBox="0 0 56 48" className={className} role="img" aria-label="UsteDev logo" style={{ flexShrink: 0 }}>
      <g transform="translate(0.00 0.00) scale(1.0000) translate(-4 -6)">
        <g fill="#f0b43c">
          <rect x={4} y={6} width={56} height={40} rx={14} />
          <path d="M13 40L10 54L28 44Z" />
        </g>
        <path d="M20 17.5L30 26L20 34.5" fill="none" stroke="#17130a" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M35 35H46" fill="none" stroke="#17130a" strokeWidth={6} strokeLinecap="round" />
      </g>
    </svg>
  );
}
