export function timeAgo(iso: string): string {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d`;
  return `${Math.floor(d / 30)}mo`;
}

export function initials(name: string): string {
  const clean = name.replace(/[^a-zA-Z0-9]/g, "");
  return (clean.slice(0, 2) || "?").toLowerCase();
}

export function statusLabel(status?: string | null): string {
  if (status === "shipped") return "SHIPPED";
  if (status === "in_progress") return "IN PROGRESS";
  if (status === "abandoned") return "ABANDONED";
  return "";
}

/** Junk placeholder values that must render as nothing (UI standard: no "nothing"/"N/A"). */
export function isBlankValue(v?: string | null): boolean {
  if (!v) return true;
  return ["", "nothing", "n/a", "na", "none", "-", "null", "undefined"].includes(v.trim().toLowerCase());
}

export function parseTags(input: string): string[] {
  return input.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 12);
}
