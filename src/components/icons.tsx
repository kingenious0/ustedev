const PATHS: Record<string, string[]> = {
  chevronUp: ["M3 10l5-5 5 5"],
  chevronDown: ["M3 6l5 5 5-5"],
  chevronRight: ["M6 3l5 5-5 5"],
  comment: ["M2 3h12v8H7l-3 3v-3H2z"],
  share: ["M12.5 3a1.8 1.8 0 1 0 .001 0Z", "M12.5 13a1.8 1.8 0 1 0 .001 0Z", "M3.5 8a1.8 1.8 0 1 0 .001 0Z", "M5.2 7l5.4-2.8M5.2 9l5.4 2.8"],
  clip: ["M13 7.5L8 12.5a3 3 0 0 1-4.2-4.2l5-5a2 2 0 0 1 2.9 2.9l-5 5a1 1 0 0 1-1.5-1.4l4.5-4.5"],
  image: ["M2.5 2.5h11v11h-11z", "M13.5 11.5L10 8l-3.5 3.5L4 9l-1.5 1.5", "M5.5 5.5a1.2 1.2 0 1 0 .001 0Z"],
  file: ["M4 2h5l3 3v9H4z", "M9 2v3h3"],
  download: ["M8 2v8", "M4.5 7L8 10.5 11.5 7", "M3 13.5h10"],
  x: ["M4 4l8 8", "M12 4l-8 8"],
  menu: ["M2 4h12M2 8h12M2 12h12"],
  pin: ["M9.5 1.8v5.4M6.5 4.6h5M8 7.2 5.8 13.5a.8.8 0 0 0 1.3.9L8 13.7l.9.7a.8.8 0 0 0 1.3-.9L8 7.2zM3 13.5h10"],
  plus: ["M8 3v10", "M3 8h10"],
  bell: ["M8 2a4 4 0 0 1 4 4v2.8l1.4 3.2H2.6L4 8.8V6a4 4 0 0 1 4-4Z", "M6.8 14.2a1.4 1.4 0 0 0 2.4 0"],
  search: ["M7 2.5a4.5 4.5 0 1 0 .001 0Z", "M10.4 10.4L14 14"],
  arrowLeft: ["M6 3L2.5 8 6 13", "M2.5 8H14"],
  check: ["M3 8.5l3.5 3.5L13 4.5"],
  home: ["M3 7.2 8 3l5 4.2V13H9.6V9.2H6.4V13H3z"],
  folder: ["M2.5 4.5h4L8 6.5h5.5v7h-11z"],
  lock: ["M3.5 7.5h9V14h-9z", "M5.5 7.5V5a2.5 2.5 0 0 1 5 0v2.5", "M8 10.2v1.6"],
  user: ["M8 8a2.5 2.5 0 1 0 .001 0Z", "M3 13.5c.8-2.4 2.7-3.6 5-3.6s4.2 1.2 5 3.6"],
  send: ["M13.5 2.5L7 9", "M13.5 2.5 9.4 13.5 6.9 8.9 2.5 6.4z"],
  flag: ["M4 13.5v-11", "M4 3h8l-2 3 2 3.5H4"],
  eyeOff: ["M2.5 2.5l11 11", "M6.8 4.6A7.5 7.5 0 0 1 8 4.5c2.5 0 4.6 1.4 5.8 3.5a8 8 0 0 1-1 1.5", "M9.2 11.4c-.4.07-.8.1-1.2.1-2.5 0-4.6-1.4-5.8-3.5A8 8 0 0 1 4.6 5.6"],
  users: ["M6 8.2a2.4 2.4 0 1 0 .001 0Z", "M1.8 13.4c.7-2.2 2.3-3.3 4.2-3.3s3.5 1.1 4.2 3.3", "M11.2 5.9a2.1 2.1 0 1 1 .001 4.2", "M12.3 10.3c1 .5 1.7 1.5 2 3.1"],
  bookmark: ["M4 2.5h8V14l-4-2.8L4 14z"],
  ghost: ["M8 2a5 5 0 0 1 5 5v6.2l-1.7-1.6L9.6 13.2 8 11.5 6.4 13.2 4.7 11.6 3 13.2V7a5 5 0 0 1 5-5Z"],
  rows: ["M5.5 4h8", "M5.5 8h8", "M5.5 12h8", "M2.6 4h.01", "M2.6 8h.01", "M2.6 12h.01"],
  cube: ["M8 1.8 13.5 4.8v6.4L8 14.2 2.5 11.2V4.8z", "M2.5 4.8 8 7.8l5.5-3", "M8 7.8v6.4"],
  link: ["M6.5 9.5a3 3 0 0 0 4.2 0l3-3a3 3 0 1 0-4.2-4.2l-1.1 1.1", "M9.5 6.5a3 3 0 0 0-4.2 0l-3 3a3 3 0 1 0 4.2 4.2l1.1-1.1"],
  dots: [],
  shield: ["M8 2l5 2v4c0 3.2-2.2 5.4-5 6.5C5.2 13.4 3 11.2 3 8V4z", "M5.9 8.1l1.5 1.5 2.8-3"],
  eye: ["M2 8c1.8-2.6 3.8-4 6-4s4.2 1.4 6 4c-1.8 2.6-3.8 4-6 4S3.8 10.6 2 8Z", "M8 10a2 2 0 1 0 .001 0Z"],
  barChart: ["M2.5 13.5h11", "M5 13.5V8.5", "M8 13.5V3.5", "M11 13.5v-6"],
};

export function Icon({ name, size = 16, className }: { name: keyof typeof PATHS; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {name === "dots" ? (
        <>
          <circle cx={3.2} cy={8} r={1.3} fill="currentColor" stroke="none" />
          <circle cx={8} cy={8} r={1.3} fill="currentColor" stroke="none" />
          <circle cx={12.8} cy={8} r={1.3} fill="currentColor" stroke="none" />
        </>
      ) : (
        PATHS[name].map((d, i) => <path key={i} d={d} />)
      )}
    </svg>
  );
}
