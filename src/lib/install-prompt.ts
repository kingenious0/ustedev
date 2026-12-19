/**
 * Install-prompt logic only — no UI, no React.
 * Platform detection (feature checks first), eligibility, and dismissal
 * bookkeeping for the mobile "add to home screen / install app" prompt.
 */

export const INSTALL_PROMPT_KEY = "ustedev_install_prompt";
export const APK_URL = "https://github.com/kingenious0/USTEDEV/releases/latest/download/ustedev.apk";
export const DISMISS_WINDOW_MS = 30 * 24 * 3600 * 1000;
export const MAX_DISMISSALS = 2;

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export type InstallPlatform = "android" | "ios" | "desktop";
export type PromptVariant = "android-native" | "android-apk" | "android-open-app" | "ios-safari" | "in-app";

/** Android application id of the native shell (see capacitor.config.ts). */
export const APP_PACKAGE = "tech.ustedev.app";

/**
 * Chrome `intent://` URL that launches the installed app.
 *
 * It targets the app's LAUNCHER intent (not an https VIEW intent): the
 * currently released APK registers no App Links handler, so an https
 * intent resolves to nothing and Chrome would follow the fallback. The
 * fallback is deliberately the current page (or the given path on this
 * site) and NEVER the APK URL — the worst case is "nothing opens", never
 * a surprise re-download of the app the user already installed.
 */
export function openAppIntentUrl(path: string = "/"): string {
  void path;
  // If the hand-off fails (older installed APK with no intent filters), land on
  // an explanation page instead of silently reloading the page the user is on.
  const fallback = typeof window !== "undefined" ? `${window.location.origin}/open-app` : "https://www.ustedev.tech/open-app";
  return `intent://#Intent;package=${APP_PACKAGE};action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;S.browser_fallback_url=${encodeURIComponent(fallback)};end`;
}

/* ---------------- apk-downloaded / open-in-app state ---------------- */

export const APK_DOWNLOADED_KEY = "ustedev_apk_downloaded";
export const OPEN_APP_DISMISSED_KEY = "ustedev_open_app_dismissed";

/** Record that this browser pulled the APK through our download flow. */
export function markApkDownloaded(now: number = Date.now()): void {
  try { localStorage.setItem(APK_DOWNLOADED_KEY, JSON.stringify({ at: now })); } catch { /* ignore */ }
}

export function readApkDownloadedAt(): number | null {
  try {
    const raw = localStorage.getItem(APK_DOWNLOADED_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at?: number };
    return Number(parsed.at) || null;
  } catch { return null; }
}

export function recordOpenAppDismissed(now: number = Date.now()): void {
  try { localStorage.setItem(OPEN_APP_DISMISSED_KEY, JSON.stringify({ at: now })); } catch { /* ignore */ }
}

/** The "open in app" card re-appears after the same 30-day window. */
export function isOpenAppSuppressed(now: number = Date.now()): boolean {
  try {
    const raw = localStorage.getItem(OPEN_APP_DISMISSED_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { at?: number };
    const at = Number(parsed.at) || 0;
    return !!at && now - at < DISMISS_WINDOW_MS;
  } catch { return false; }
}

type NavLike = Pick<Navigator, "userAgent" | "maxTouchPoints"> & { standalone?: boolean };

/* ---------------- dismissal storage ---------------- */

export interface DismissalState {
  count: number;
  lastAt: number | null;
}

const LEGACY_KEY = "ustedev:install-state";

export function readDismissals(): DismissalState {
  try {
    const raw = localStorage.getItem(INSTALL_PROMPT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DismissalState> | number;
      if (typeof parsed === "number") return { count: parsed > 0 ? 1 : 0, lastAt: parsed > 0 ? parsed : null };
      return { count: Number(parsed.count) || 0, lastAt: Number(parsed.lastAt) || null };
    }
    // Legacy key from the previous prompt: honor one prior dismissal.
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy) as { dismissedAt?: number };
      if (parsed.dismissedAt) return { count: 1, lastAt: parsed.dismissedAt };
    }
  } catch {
    /* private mode / storage unavailable: behave as never dismissed */
  }
  return { count: 0, lastAt: null };
}

export function recordDismissal(now: number = Date.now()): DismissalState {
  const next: DismissalState = { count: readDismissals().count + 1, lastAt: now };
  try {
    localStorage.setItem(INSTALL_PROMPT_KEY, JSON.stringify(next));
  } catch {
    /* private mode can throw; dismissal just won't persist */
  }
  return next;
}

export function isDismissalSuppressed(state: DismissalState = readDismissals(), now: number = Date.now()): boolean {
  // Count-without-timestamp only happens for legacy state; a timestamped
  // dismissal expires after the window even past MAX_DISMISSALS (otherwise
  // two early dismissals would hide the prompt forever).
  if (state.count >= MAX_DISMISSALS && !state.lastAt) return true;
  if (!state.lastAt) return false;
  return now - state.lastAt < DISMISS_WINDOW_MS;
}

/* ---------------- environment / platform ---------------- */

export function isStandalone(nav: NavLike = navigator): boolean {
  try {
    if (typeof window !== "undefined" && window.matchMedia("(display-mode: standalone)").matches) return true;
  } catch { /* ignore */ }
  return nav.standalone === true;
}

/** Feature check via the Capacitor global the native shell injects (no plugin import needed). */
export function isCapacitorApp(win: Window = window): boolean {
  const cap = (win as unknown as { Capacitor?: { isNativePlatform?: () => boolean; getPlatform?: () => string } }).Capacitor;
  if (!cap) return false;
  if (typeof cap.isNativePlatform === "function") {
    try { return cap.isNativePlatform(); } catch { return false; }
  }
  return typeof cap.getPlatform === "function" && cap.getPlatform() !== "web";
}

export function detectPlatform(ua: string = navigator.userAgent, maxTouchPoints: number = navigator.maxTouchPoints ?? 0): InstallPlatform {
  // iPadOS reports as Macintosh; touch points are the giveaway.
  if (/iPad|iPhone|iPod/i.test(ua) || (/Macintosh/i.test(ua) && maxTouchPoints > 1)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}

const IN_APP_RE = /(WhatsApp|Instagram|FBAN|FBAV|FBIS|FB_IAB|Facebook|TikTok|musical_ly|Snapchat|Line\/)/i;
export function isInAppBrowser(ua: string = navigator.userAgent): boolean {
  return IN_APP_RE.test(ua);
}

export function isIOSSafari(ua: string = navigator.userAgent, platform: InstallPlatform = detectPlatform(ua)): boolean {
  return platform === "ios" && /Safari/i.test(ua) && !/(CriOS|FxiOS|EdgiOS|OPiOS|GSA)/i.test(ua) && !isInAppBrowser(ua);
}

/* ---------------- route / page-state gates ---------------- */

export function isExcludedRoute(pathname: string): boolean {
  const p = pathname || "/";
  if (p === "/login" || p.startsWith("/login/") || p === "/signup" || p.startsWith("/signup/")) return true;
  if (p === "/submit") return true;
  if (/(^|\/)edit(\/|$)/.test(p)) return true;
  if (/^\/post\/[^/]+/.test(p)) return true; // post detail (incl. comment detail)
  return false;
}

export function hasOpenModal(doc: Document = document): boolean {
  const nodes = doc.querySelectorAll('dialog[open], [aria-modal="true"]');
  return Array.from(nodes).some((el) => !el.closest("[data-install-prompt]"));
}

export function isKeyboardOpen(win: Window = window): boolean {
  const vv = win.visualViewport;
  if (!vv) return false;
  return win.innerHeight - vv.height > 120;
}

/* ---------------- eligibility ---------------- */

export function isEligible(input: { distinctPages: number; routeChanges: number; elapsedMs: number }): boolean {
  if (input.distinctPages >= 2) return true;
  // First page alone qualifies after a short dwell — requiring a second
  // page (or 30s + navigation) meant most visitors never saw the prompt.
  return input.elapsedMs >= 8_000;
}

/* ---------------- variant resolution ---------------- */

export function resolveVariant(input: {
  platform: InstallPlatform;
  inApp: boolean;
  iosSafari: boolean;
  hasNativePrompt: boolean;
  apkAvailable: boolean;
}): PromptVariant | null {
  if (input.platform === "desktop") return null;
  if (input.inApp) return "in-app";
  if (input.platform === "android") {
    // Prefer the real APK download over Chrome's PWA install prompt:
    // the native prompt only adds a home-screen web app, not the app itself.
    if (input.apkAvailable) return "android-apk";
    return input.hasNativePrompt ? "android-native" : null;
  }
  return input.iosSafari ? "ios-safari" : null;
}

/* ---------------- APK fallback ---------------- */

export function formatFileSize(bytes: number | null): string | null {
  if (bytes == null || !Number.isFinite(bytes) || bytes <= 0) return null;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  const mb = bytes / (1024 * 1024);
  const rounded = Math.round(mb * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded} MB`;
}

/**
 * Availability/size probe for the APK fallback. The HEAD itself targets
 * APK_URL (GitHub Release asset) but runs server-side via
 * /api/install/apk: the asset host sends no CORS headers, so a direct
 * browser fetch is blocked and could never read the result.
 */
export const APK_DOWNLOAD_URL = "/api/download-apk";

export interface ApkProgress {
  loadedBytes: number;
  totalBytes: number | null;
}

/**
 * Downloads the APK in-page through the same-origin proxy route (direct
 * GitHub fetch is CORS-blocked), reporting stream progress. Resolves with
 * the file as a Blob; rejects with an AbortError when `signal` aborts.
 */
export async function downloadApk(
  onProgress: (p: ApkProgress) => void,
  signal?: AbortSignal,
  expectedTotalBytes?: number | null,
): Promise<Blob> {
  const res = await fetch(APK_DOWNLOAD_URL, { signal });
  if (!res.ok) throw new Error(`APK download failed (${res.status}).`);
  const headerTotal = Number(res.headers.get("content-length"));
  const totalBytes = Number.isFinite(headerTotal) && headerTotal > 0 ? headerTotal : expectedTotalBytes ?? null;

  if (!res.body?.getReader) {
    const buf = await res.arrayBuffer();
    onProgress({ loadedBytes: buf.byteLength, totalBytes: buf.byteLength });
    return new Blob([buf], { type: "application/vnd.android.package-archive" });
  }

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let loadedBytes = 0;
  onProgress({ loadedBytes: 0, totalBytes });
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      loadedBytes += value.byteLength;
      onProgress({ loadedBytes, totalBytes });
    }
  }
  return new Blob(chunks as BlobPart[], { type: "application/vnd.android.package-archive" });
}

/**
 * Hands a downloaded APK Blob to the OS without navigating away: tries the
 * Web Share API with a file first (Android share sheet → installer/files),
 * then falls back to a programmatic anchor download. Returns which path
 * was used. A cancelled share sheet falls through to the anchor download.
 */
export async function saveApkBlob(blob: Blob): Promise<"shared" | "saved"> {
  const file = new File([blob], "ustedev.apk", { type: "application/vnd.android.package-archive" });
  const nav = navigator as Navigator & { canShare?: (data: { files?: File[] }) => boolean };
  if (typeof nav.canShare === "function" && typeof nav.share === "function") {
    try {
      if (nav.canShare({ files: [file] })) {
        await nav.share({ files: [file], title: "UsteDev" });
        return "shared";
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        // User dismissed the share sheet — fall through to a plain download.
      } else {
        // Share failed for another reason — fall through to download.
      }
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "ustedev.apk";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return "saved";
}

export async function checkApk(): Promise<{ available: boolean; sizeBytes: number | null }> {
  try {
    const res = await fetch("/api/install/apk", { headers: { accept: "application/json" } });
    if (!res.ok) return { available: false, sizeBytes: null };
    const data = (await res.json()) as { available?: boolean; sizeBytes?: number | null };
    return {
      available: !!data.available,
      sizeBytes: typeof data.sizeBytes === "number" && data.sizeBytes > 0 ? data.sizeBytes : null,
    };
  } catch {
    return { available: false, sizeBytes: null };
  }
}
