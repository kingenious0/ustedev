"use client";

import { useState } from "react";
import { Icon } from "./icons";

export function ShareButton({ href }: { href?: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = href ? new URL(href, window.location.origin).toString() : window.location.href;
    try {
      const { Capacitor } = await import("@capacitor/core");
      if (Capacitor.isNativePlatform()) {
        const { Share } = await import("@capacitor/share");
        await Share.share({ title: "UsteDev", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch { /* share/clipboard unavailable */ }
  }
  return (
    <button type="button" onClick={share} className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-btn text-[13px] text-tx-meta hover:text-tx-primary hover:bg-raised transition-colors duration-state">
      <Icon name="share" size={15} /> {copied ? "Link copied" : "Share"}
    </button>
  );
}
