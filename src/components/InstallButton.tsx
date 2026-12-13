"use client";

import { useEffect, useState } from "react";
import { Icon } from "./icons";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallButton() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) return;
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setDeferred(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!deferred) return null;

  return (
    <button
      type="button"
      aria-label="Install UsteDev app"
      onClick={async () => {
        await deferred.prompt().catch(() => undefined);
        await deferred.userChoice.catch(() => undefined);
        setDeferred(null);
      }}
      className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-btn border border-line-input text-tx-body hover:text-tx-primary hover:border-line-emphasis transition-colors duration-state shrink-0"
    >
      <Icon name="download" size={16} />
      <span className="hidden sm:inline text-[13px] font-medium">Install</span>
    </button>
  );
}
