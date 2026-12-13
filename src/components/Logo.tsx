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
