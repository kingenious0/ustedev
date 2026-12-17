"use client";

import { useEffect, useState } from "react";
import {
  APK_DOWNLOAD_URL,
  detectPlatform,
  isCapacitorApp,
  isStandalone,
  markApkDownloaded,
  openAppIntentUrl,
  readApkDownloadedAt,
} from "@/lib/install-prompt";
import { Icon } from "./icons";

/**
 * Permanent "get the app" entry point (sidebar footer + mobile drawer).
 * Renders nothing inside the native app / installed PWA, and nothing on
 * iOS (no APK there — the install sheet covers it). Android & desktop get
 * the download; once this browser has downloaded via us it flips to
 * "Open UsteDev app" (intent:// deep link, APK fallback if not installed).
 */
export function GetAppButton() {
  const [mode, setMode] = useState<null | "download" | "open">(null);
  const [path, setPath] = useState("/");

  useEffect(() => {
    if (isCapacitorApp() || isStandalone()) return;
    if (detectPlatform() === "ios") return;
    setPath(window.location.pathname || "/");
    setMode(readApkDownloadedAt() ? "open" : "download");
  }, []);

  if (!mode) return null;

  const cls =
    "w-full inline-flex items-center justify-center gap-1.5 bg-accent text-on-accent font-semibold text-[14px] px-4 py-2.5 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state";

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
