"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import { Ted } from "./Ted";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const STATE_KEY = "ustedev:install-state";
const DISMISS_DAYS = 90;

interface InstallState { dismissedAt?: number; installed?: boolean }

function readState(): InstallState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    return raw ? (JSON.parse(raw) as InstallState) : {};
  } catch {
    return {};
  }
}
function writeState(patch: InstallState) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify({ ...readState(), ...patch }));
  } catch { /* ignore */ }
}
function recentlyDismissed(): boolean {
  const { dismissedAt } = readState();
  return !!dismissedAt && Date.now() - dismissedAt < DISMISS_DAYS * 24 * 3600 * 1000;
}

/**
 * Install prompt as a popup card. Persistent dismissal: shows at most once
 * per 90 days, never after install, never inside the installed app.
 */
export function InstallPopup() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) {
      writeState({ installed: true });
      return;
    }
    const existing = readState();
    if (existing.installed || recentlyDismissed()) return;

    const onPrompt = (e: Event) => {
      e.preventDefault();
      if (readState().installed || recentlyDismissed()) return;
      setDeferred(e as BeforeInstallPromptEvent);
      // Small delay so it never feels like it pops on every page load.
      timerRef.current = setTimeout(() => setVisible(true), 1500);
    };
    const onInstalled = () => {
      writeState({ installed: true });
      setVisible(false);
      setDeferred(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function dismiss() {
    writeState({ dismissedAt: Date.now() });
    setVisible(false);
  }

  if (!visible || !deferred) return null;

  return (
    <div
      role="dialog"
      aria-label="Install UsteDev"
      className="fixed z-50 bottom-[76px] md:bottom-4 right-4 left-4 sm:left-auto sm:w-[340px] bg-surface border border-line rounded-card p-4 flex items-start gap-3"
    >
      <Ted state="idle" size={44} />
      <div className="flex-1 min-w-0">
        <p className="text-[15px] font-semibold text-tx-strong leading-[21px]">Install UsteDev</p>
        <p className="text-[13.5px] leading-[20px] text-tx-body mt-0.5">Add it to your home screen for a full-screen app — no browser bars.</p>
        <div className="flex items-center gap-2 mt-3">
          <button
            type="button"
            onClick={async () => {
              const choice = await deferred.prompt().catch(() => null).then(() => deferred.userChoice.catch(() => null));
              if (choice?.outcome === "accepted") {
                writeState({ installed: true });
                setVisible(false);
              } else {
                dismiss();
              }
            }}
            className="inline-flex items-center gap-1.5 bg-accent text-on-accent font-semibold text-[14px] px-4 rounded-btn min-h-[40px] hover:brightness-110 transition duration-state"
          >
            <Icon name="download" size={15} /> Install
          </button>
          <button type="button" onClick={dismiss} className="text-[13.5px] text-tx-meta hover:text-tx-primary transition-colors duration-state min-h-[40px] px-2">
            Not now
          </button>
        </div>
      </div>
      <button type="button" onClick={dismiss} aria-label="Dismiss install prompt" className="shrink-0 inline-flex items-center justify-center min-w-[36px] min-h-[36px] -mr-1 text-tx-meta hover:text-tx-primary transition-colors duration-state">
        <Icon name="x" size={16} />
      </button>
    </div>
  );
}
