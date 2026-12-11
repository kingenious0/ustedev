import { initials } from "@/lib/format";

export function Avatar({ username, url, size = 24 }: { username: string; url?: string | null; size?: number }) {
  const cls = "shrink-0 border border-border-hairline bg-avatar-bg overflow-hidden flex items-center justify-center";
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={url} alt="" width={size} height={size} className={`${cls} object-cover`} style={{ width: size, height: size }} />
    );
  }
  return (
    <span className={`${cls} font-label text-label-sm text-text-secondary`} style={{ width: size, height: size }} aria-hidden="true">
      {initials(username)}
    </span>
  );
}
