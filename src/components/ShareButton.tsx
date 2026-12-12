"use client";

import { useState } from "react";
import { Icon } from "./icons";

export function ShareButton({ href }: { href?: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = href ? new URL(href, window.location.origin).toString() : window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch { /* clipboard unavailable */ }
  }
  return (
    <button type="button" onClick={share} className="inline-flex items-center gap-1.5 text-[13px] text-tx-meta hover:text-tx-primary transition-colors duration-state min-h-[44px] px-1">
      <Icon name="share" size={15} /> {copied ? "Link copied" : "Share"}
    </button>
  );
}
