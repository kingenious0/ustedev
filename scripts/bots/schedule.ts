/**
 * Bot posting schedule (Ghana time — Accra is UTC+0, so UTC hours apply).
 * Each bot has a primary window; outside it, actions only happen on a
 * small jitter chance. The 1:00–2:30am window is raw-secrets-only.
 */

export interface BotWindow {
  key: string;
  label: string;
  /** Hours in 24h clock, fractional (e.g. 6.5 = 06:30). End exclusive. */
  startHour: number;
  endHour: number;
  usernames: string[];
}

export const BOT_SCHEDULE: BotWindow[] = [
  {
    key: "morning",
    label: "morning commute/study dread",
    startHour: 6.5,
    endHour: 8,
    usernames: ["efua_cs", "akosua_dev"],
  },
  {
    key: "lunch",
    label: "lunch break banter",
    startHour: 12,
    endHour: 14,
    usernames: ["codekwame", "kofi_backend", "nana_ui"],
  },
  {
    key: "evening",
    label: "evening build/ship window",
    startHour: 17,
    endHour: 19,
    usernames: ["ama_shipping", "david_web", "yaw_codes", "kojo_android"],
  },
  {
    key: "late-night",
    label: "late-night study + secrets",
    startHour: 21,
    endHour: 23.5,
    usernames: ["tundelurks", "amabuilds", "kwesi_data", "tunde_sec"],
  },
  {
    key: "raw-secrets",
    label: "raw secrets only",
    startHour: 1,
    endHour: 2.5,
    usernames: ["tundelurks", "afia_graphics"],
  },
];

/** Key of the raw-secrets window: during it, only secrets are allowed. */
export const RAW_SECRETS_WINDOW_KEY = "raw-secrets";

export function ghanaHours(date: Date): number {
  return date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
}

export function inWindow(date: Date, w: BotWindow): boolean {
  const h = ghanaHours(date);
  return h >= w.startHour && h < w.endHour;
}

export function windowForUsername(username: string): BotWindow | null {
  return BOT_SCHEDULE.find((w) => w.usernames.includes(username.toLowerCase())) ?? null;
}

export function isRawSecretsTime(date: Date): boolean {
  const w = BOT_SCHEDULE.find((x) => x.key === RAW_SECRETS_WINDOW_KEY);
  return !!w && inWindow(date, w);
}

/**
 * Activity multiplier for a bot right now: 1 inside its primary window,
 * 0.2 (“jitter”) anywhere else. Multiply the bot's base probabilities by this.
 */
export function activityFactor(username: string, date: Date = new Date()): number {
  const w = windowForUsername(username);
  return w && inWindow(date, w) ? 1 : 0.2;
}

/** Next datetime this username's primary window starts (or now, if inside it), plus 0–75% jitter into the window. */
export function nextWindowDue(username: string, from: Date = new Date()): Date {
  const w = windowForUsername(username);
  if (!w) return from;
  const d = new Date(from);
  d.setUTCSeconds(0, 0);
  const startToday = new Date(d);
  startToday.setUTCHours(Math.floor(w.startHour), Math.floor((w.startHour % 1) * 60), 0, 0);
  const endToday = new Date(startToday.getTime() + (w.endHour - w.startHour) * 3600000);
  let base: Date;
  if (d >= startToday && d < endToday) base = new Date(d);
  else if (d < startToday) base = startToday;
  else {
    base = new Date(startToday);
    base.setUTCDate(base.getUTCDate() + 1);
  }
  const windowMs = (w.endHour - w.startHour) * 3600000;
  return new Date(base.getTime() + Math.random() * windowMs * 0.75);
}
