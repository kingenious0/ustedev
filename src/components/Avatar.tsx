const PALETTE = ["#f0b43c", "#7cb4ff", "#5fd3a4", "#c4a8ff", "#f08a7c", "#9a9aa1"];

export function avatarColor(username: string): string {
  let h = 0;
  for (let i = 0; i < username.length; i++) h = (h * 31 + username.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

export function Avatar({
  username,
  url,
  size = 28,
  fontSize,
}: {
  username: string;
  url?: string | null;
  size?: number;
  fontSize?: number;
}) {
  const cls = "rounded-full shrink-0 grid place-items-center font-semibold select-none overflow-hidden";
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={url} alt="" width={size} height={size} className={`${cls} object-cover`} style={{ width: size, height: size }} loading="lazy" />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${cls} text-[#0e0e10]`}
      style={{ width: size, height: size, background: avatarColor(username), fontSize: fontSize ?? Math.max(11, Math.round(size * 0.43)) }}
    >
      {(username.replace(/^@/, "")[0] || "?").toUpperCase()}
    </span>
  );
}
