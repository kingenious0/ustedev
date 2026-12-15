"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Icon } from "./icons";
import { LogoMark } from "./Logo";
import {
  APK_URL,
  checkApk,
  detectPlatform,
  formatFileSize,
  hasOpenModal,
  isCapacitorApp,
  isDismissalSuppressed,
  isEligible,
  isExcludedRoute,
  isInAppBrowser,
  isIOSSafari,
  isKeyboardOpen,
  isStandalone,
  recordDismissal,
  resolveVariant,
  type BeforeInstallPromptEvent,
  type InstallPlatform,
  type PromptVariant,
} from "@/lib/install-prompt";

/* ---------- inline SVG glyphs for the step tiles (16px grid, 1.7 stroke) ---------- */

function ShareGlyph() {
  return (
    <svg width="22" height="22" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 8V1.8M5 4.8 8 1.8l3 3" />
      <path d="M3 6.8v5.7A1.5 1.5 0 0 0 4.5 14h7A1.5 1.5 0 0 0 13 12.5V6.8" />
    </svg>
  );
}

function PlusSquareGlyph() {
  return (
    <svg width="22" height="22" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="2.5" width="11" height="11" rx="2.5" />
      <path d="M8 5.5v5M5.5 8h5" />
    </svg>
  );
}

function DotsGlyph() {
  return (
    <svg width="22" height="22" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <circle cx="3.2" cy="8" r="1.4" />
      <circle cx="8" cy="8" r="1.4" />
      <circle cx="12.8" cy="8" r="1.4" />
    </svg>
  );
}

function ExternalGlyph() {
  return (
    <svg width="22" height="22" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6.5 3.5H3.5v9h9V9.5M9.2 3H13v3.8M12.8 3.2 8.4 7.6" />
    </svg>
  );
}

function StepTile({ children }: { children: React.ReactNode }) {
  return (
    <span className="w-[52px] h-[52px] shrink-0 rounded-[12px] bg-raised border border-line grid place-items-center text-tx-primary">
      {children}
    </span>
  );
}

function StepRow({ n, icon, text, last }: { n: number; icon: React.ReactNode; text: React.ReactNode; last?: boolean }) {
  return (
    <div className={`flex items-center gap-3.5 py-4 ${last ? "" : "border-b border-line"}`}>
      <span
        aria-hidden="true"
        className="w-6 h-6 shrink-0 rounded-full grid place-items-center text-[12px] font-bold text-accent"
        style={{ background: "var(--badge-collab-bg)" }}
      >
        {n}
      </span>
      <StepTile>{icon}</StepTile>
      <p className="flex-1 min-w-0 text-[15.5px] leading-[22px] text-tx-primary">{text}</p>
    </div>
  );
}

/**
 * Smart install prompt. All decisions (platform, eligibility, dismissal
 * windows, APK availability) live in `@/lib/install-prompt`; this component
 * is only the presentation layer. Non-blocking: the Android card floats
 * above the bottom tab bar, and the iOS / in-app sheets dock above it too,
 * so the tab bar stays visible and tappable.
 */
export function InstallPopup() {
  const pathname = usePathname() ?? "/";
  const [variant, setVariant] = useState<PromptVariant | null>(null);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [apkSize, setApkSize] = useState<string | null>(null);

  const deadRef = useRef(false);
  const consumedRef = useRef(false);
  const variantRef = useRef<PromptVariant | null>(null);
  const deferredRef = useRef<BeforeInstallPromptEvent | null>(null);
  const platformRef = useRef<InstallPlatform>("desktop");
  const inAppRef = useRef(false);
  const iosSafariRef = useRef(false);
  const apkStatusRef = useRef<"unknown" | "checking" | "available" | "unavailable">("unknown");
  const apkAvailableRef = useRef(false);
  const pathnameRef = useRef(pathname);
  const lastPathRef = useRef<string | null>(null);
  const visitedRef = useRef<Set<string>>(new Set());
  const routeChangesRef = useRef(0);
  const startedAtRef = useRef(Date.now());

  const show = useCallback((v: PromptVariant) => {
    variantRef.current = v;
    setVariant(v);
  }, []);
  const hide = useCallback(() => {
    variantRef.current = null;
    setVariant(null);
  }, []);

  const dismiss = useCallback(() => {
    recordDismissal();
    consumedRef.current = true;
    hide();
  }, [hide]);

  /* Track distinct pages + route changes for eligibility. */
  useEffect(() => {
    pathnameRef.current = pathname;
    if (lastPathRef.current !== null && lastPathRef.current !== pathname) routeChangesRef.current += 1;
    lastPathRef.current = pathname;
    visitedRef.current.add(pathname);
  }, [pathname]);

  /* One-time environment setup + native prompt capture. */
  useEffect(() => {
    if (isStandalone() || isCapacitorApp()) {
      deadRef.current = true;
      return;
    }
    const platform = detectPlatform();
    platformRef.current = platform;
    inAppRef.current = isInAppBrowser();
    iosSafariRef.current = isIOSSafari(navigator.userAgent, platform);
    if (platform === "desktop") {
      deadRef.current = true;
      return;
    }

    const onPrompt = (e: Event) => {
      e.preventDefault();
      deferredRef.current = e as BeforeInstallPromptEvent;
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      consumedRef.current = true;
      hide();
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, [hide]);

  /* Gate evaluation: show once when eligible, hide (for the session) if a
     gate closes while visible. */
  useEffect(() => {
    const tick = () => {
      if (deadRef.current || consumedRef.current) return;
      const gated =
        isExcludedRoute(pathnameRef.current) || hasOpenModal() || isKeyboardOpen();

      if (variantRef.current) {
        if (gated) {
          consumedRef.current = true;
          hide();
        }
        return;
      }
      if (gated || isDismissalSuppressed()) return;

      const eligible = isEligible({
        distinctPages: visitedRef.current.size,
        routeChanges: routeChangesRef.current,
        elapsedMs: Date.now() - startedAtRef.current,
      });
      if (!eligible) return;

      const platform = platformRef.current;
      // Android: probe the APK first and wait for the answer before deciding.
      // The APK download wins over Chrome's PWA prompt (see resolveVariant);
      // the native prompt is only the fallback when no APK is reachable.
      if (platform === "android" && !inAppRef.current && apkStatusRef.current !== "available" && apkStatusRef.current !== "unavailable") {
        if (apkStatusRef.current === "unknown") {
          apkStatusRef.current = "checking";
          void checkApk().then((r) => {
            apkStatusRef.current = r.available ? "available" : "unavailable";
            apkAvailableRef.current = r.available;
            if (r.available) setApkSize(formatFileSize(r.sizeBytes));
          });
        }
        return;
      }

      const resolved = resolveVariant({
        platform,
        inApp: inAppRef.current,
        iosSafari: iosSafariRef.current,
        hasNativePrompt: !!deferredRef.current,
        apkAvailable: apkAvailableRef.current,
      });
      if (resolved) show(resolved);
    };

    tick();
    const id = setInterval(tick, 600);
    return () => clearInterval(id);
  }, [hide, show, pathname, deferred]);

  /* Escape dismisses a sheet. */
  useEffect(() => {
    if (!variant) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") dismiss(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [variant, dismiss]);

  if (!variant) return null;

  const tabBarOffset = "calc(var(--tab-bar-height, 68px) + 12px + env(safe-area-inset-bottom, 0px))";

  /* ---------------- Android: floating card ---------------- */
  if (variant === "android-native" || variant === "android-apk") {
    const isApk = variant === "android-apk";
    const installCls =
      "inline-flex items-center justify-center gap-1.5 bg-accent text-on-accent font-semibold text-[15px] px-5 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state";
    return (
      <div
        data-install-prompt=""
        role="dialog"
        aria-label="Install UsteDev"
        className="install-prompt-enter fixed z-50 left-4 right-4 sm:left-auto sm:right-4 sm:w-[360px] bg-surface border border-line rounded-[16px] p-4"
        style={{ bottom: `calc(${tabBarOffset} + 12px)` }}
      >
        <div className="flex items-start gap-3">
          <LogoMark height={38} />
          <div className="flex-1 min-w-0 pt-0.5">
            <p className="text-[16px] font-semibold text-tx-strong leading-[21px]">Get the UsteDev app</p>
            <p className="text-[13.5px] leading-[19px] text-tx-body mt-0.5">
              Full screen, faster, and one tap from your home screen.
            </p>
          </div>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss install prompt"
            className="shrink-0 -mr-2 -mt-2 inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-tx-meta hover:text-tx-primary transition-colors duration-state"
          >
            <Icon name="x" size={17} />
          </button>
        </div>
        <div className="flex items-center justify-between gap-3 mt-3.5">
          {isApk ? (
            <p className="font-mono text-[12px] leading-[16px] text-tx-meta min-w-0 truncate">
              APK{apkSize ? ` · ${apkSize}` : ""} · No Play Store yet
            </p>
          ) : (
            <span />
          )}
          {isApk ? (
            <a
              href={APK_URL}
              download
              onClick={() => { consumedRef.current = true; hide(); }}
              className={installCls}
            >
              Install
            </a>
          ) : (
            <button
              type="button"
              onClick={async () => {
                const prompt = deferredRef.current;
                if (!prompt) return;
                await prompt.prompt().catch(() => undefined);
                const choice = await prompt.userChoice.catch(() => null);
                if (choice?.outcome === "accepted") {
                  consumedRef.current = true;
                  hide();
                } else {
                  dismiss();
                }
              }}
              className={installCls}
            >
              Install
            </button>
          )}
        </div>
      </div>
    );
  }

  /* ---------------- iOS Safari / in-app browser: bottom sheet ---------------- */
  const isIos = variant === "ios-safari";
  return (
    <div data-install-prompt="" className="fixed inset-0 z-50 pointer-events-none">
      <button
        type="button"
        aria-label="Dismiss install prompt"
        onClick={dismiss}
        className="pointer-events-auto absolute inset-x-0 top-0 bg-black/60 cursor-default"
        style={{ bottom: tabBarOffset }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isIos ? "Install UsteDev" : "Open in your browser to install"}
        className="install-prompt-enter pointer-events-auto absolute inset-x-0 bg-surface border-t border-line rounded-t-[20px] px-5 pt-2 overflow-y-auto"
        style={{ bottom: tabBarOffset, maxHeight: `calc(100dvh - var(--tab-bar-height, 68px) - env(safe-area-inset-bottom, 0px))` }}
      >
        <div aria-hidden="true" className="w-10 h-1 rounded-full bg-line-emphasis mx-auto mt-1.5 mb-4" />

        {isIos ? (
          <>
            <div className="flex items-center gap-3">
              <LogoMark height={38} />
              <div className="min-w-0">
                <p className="text-[19px] font-semibold text-tx-strong leading-[24px]">Install UsteDev</p>
                <p className="text-[13.5px] leading-[19px] text-tx-body">Add it to your home screen. Takes 10 seconds.</p>
              </div>
            </div>
            <div className="mt-2">
              <StepRow n={1} icon={<ShareGlyph />} text={<>Tap the <strong>Share</strong> button in Safari&apos;s toolbar</>} />
              <StepRow n={2} icon={<PlusSquareGlyph />} text={<>Scroll down and tap <strong>Add to Home Screen</strong></>} />
              <StepRow n={3} icon={<LogoMark height={26} />} last text={<>Tap <strong>Add</strong>. UsteDev appears on your home screen</>} />
            </div>
            <button
              type="button"
              onClick={dismiss}
              className="mt-4 w-full inline-flex items-center justify-center bg-accent text-on-accent font-semibold text-[16px] rounded-btn min-h-[52px] hover:brightness-110 transition duration-state"
            >
              Got it
            </button>
            <p className="font-mono text-[12px] leading-[17px] text-tx-meta text-center mt-3 pb-1">
              The Share button is at the bottom of your screen ↓
            </p>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <LogoMark height={38} />
              <p className="flex-1 min-w-0 text-[19px] font-semibold text-tx-strong leading-[24px]">
                Open in your browser to install
              </p>
            </div>
            <p className="text-[14.5px] leading-[21px] text-tx-body mt-3">
              You&apos;re viewing UsteDev inside another app, which can&apos;t add it to your home screen.
            </p>
            <div className="mt-2">
              <StepRow n={1} icon={<DotsGlyph />} text="Tap the ⋯ or Share menu" />
              <StepRow n={2} icon={<ExternalGlyph />} last text={<>Choose <strong>Open in browser</strong></>} />
            </div>
            <button
              type="button"
              onClick={dismiss}
              className="mt-4 w-full inline-flex items-center justify-center bg-accent text-on-accent font-semibold text-[16px] rounded-btn min-h-[52px] hover:brightness-110 transition duration-state"
            >
              Got it
            </button>
          </>
        )}
      </div>
    </div>
  );
}
