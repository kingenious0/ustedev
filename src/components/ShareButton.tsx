"use client";

import { useState } from "react";

export function ShareButton() {
  const [copied, setCopied] = useState(false);
  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch { /* clipboard unavailable */ }
  }
  return (
    <button type="button" onClick={share} className="font-label text-label-md text-text-faint hover:text-accent transition-colors duration-state-change ease-state-change">
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
