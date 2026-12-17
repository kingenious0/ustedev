"use client";

import { useEffect, useRef, useState } from "react";
import {
  APK_DOWNLOAD_URL,
  detectPlatform,
  isCapacitorApp,
  isStandalone,
  markApkDownloaded,
  openAppIntentUrl,
  readApkDownloadedAt,
  type BeforeInstallPromptEvent,
} from "@/lib/install-prompt";
import { Icon } from "./icons";

/**
 * Permanent "get the app" entry point (sidebar footer + mobile drawer),
 * per platform:
 * - Inside the native app / installed PWA: renders nothing.
 * - iOS: nothing here (the install sheet covers it).
 * - Desktop: PWA install only ("Install UsteDev" via beforeinstallprompt).
 *   Never the APK button, and never "Open in app" — if this browser already
 *   downloaded the APK, desktop shows nothing.
 * - Android browser: "Download Android app", flipping to "Open UsteDev app"
 *   (intent:// deep link, APK fallback if not installed) after a download
 *   through us.
 */
export function GetAppButton() {
  const [mode, setMode] = useState<null | "download" | "open" | "pwa">(null);
  const [path, setPath] = useState("/");
  const pwaPromptRef = useRef<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (isCapacitorApp() || isStandalone()) return;
    const platform = detectPlatform();
    if (platform === "ios") return;

    if (platform === "desktop") {
      // Already downloaded the APK here: desktop gets no nag at all.
      if (readApkDownloadedAt()) return;
      const onBip = (e: Event) => {
        e.preventDefault();
        pwaPromptRef.current = e as BeforeInstallPromptEvent;
        setMode("pwa");
      };
      const onInstalled = () => setMode(null);
      window.addEventListener("beforeinstallprompt", onBip);
      window.addEventListener("appinstalled", onInstalled);
      return () => {
        window.removeEventListener("beforeinstallprompt", onBip);
        window.removeEventListener("appinstalled", onInstalled);
      };
    }

    setPath(window.location.pathname || "/");
    setMode(readApkDownloadedAt() ? "open" : "download");
  }, []);

  if (!mode) return null;

  const cls =
    "w-full inline-flex items-center justify-center gap-1.5 bg-accent text-on-accent font-semibold text-[14px] px-4 py-2.5 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state";

  if (mode === "pwa") {
    return (
      <button
        type="button"
        className={cls}
        onClick={async () => {
          const prompt = pwaPromptRef.current;
          if (!prompt) return;
          await prompt.prompt().catch(() => undefined);
          const choice = await prompt.userChoice.catch(() => null);
          if (choice?.outcome === "accepted") setMode(null);
        }}
      >
        <Icon name="download" size={16} /> Install UsteDev
      </button>
    );
  }

  if (mode === "open") {
    return (
      <a href={openAppIntentUrl(path)} className={cls}>
        Open UsteDev app
      </a>
    );
  }

  return (
    <a href={APK_DOWNLOAD_URL} onClick={() => markApkDownloaded()} className={cls}>
      <Icon name="download" size={16} /> Download Android app
    </a>
  );
}
