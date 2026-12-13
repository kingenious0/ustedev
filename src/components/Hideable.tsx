"use client";

import { useEffect, useState, type ReactNode } from "react";

export const HIDE_EVENT = "ustedev:hide";
const STORAGE_KEY = "ustedev:hidden";

export function readHidden(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) as string[] : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function hideItem(key: string) {
  try {
    const next = [...new Set([...readHidden(), key])];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch { /* storage unavailable */ }
  window.dispatchEvent(new CustomEvent(HIDE_EVENT, { detail: key }));
}

/** Wraps a row; hides itself when its key is in localStorage hidden list or a hide event fires. */
export function Hideable({ hideKey, children }: { hideKey: string; children: ReactNode }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    setHidden(readHidden().includes(hideKey));
    const onHide = (e: Event) => {
      if ((e as CustomEvent<string>).detail === hideKey) setHidden(true);
    };
    window.addEventListener(HIDE_EVENT, onHide);
    return () => window.removeEventListener(HIDE_EVENT, onHide);
  }, [hideKey]);

  if (hidden) return null;
  return <>{children}</>;
}
