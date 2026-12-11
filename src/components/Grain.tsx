export function Grain() {
  return (
    <svg className="fixed inset-0 w-full h-full pointer-events-none opacity-[0.035] z-50" aria-hidden="true">
      <filter id="ustdev-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
      </filter>
      <rect width="100%" height="100%" filter="url(#ustdev-grain)" />
    </svg>
  );
}
