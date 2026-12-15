"use client";

import Link from "next/link";
import { useState, type ComponentProps, type ReactNode } from "react";
import { useRouter } from "next/navigation";

/**
 * Notification row link: clicking an unread notification marks it read
 * (POST /api/notifications {id}) before navigating to its target, then
 * refreshes so the header unread count updates.
 */
export function NotificationRowLink({
  id,
  href,
  isRead,
  children,
  ...rest
}: {
  id: string;
  href: string;
  isRead: boolean;
  children: ReactNode;
} & Omit<ComponentProps<typeof Link>, "href" | "children">) {
  const router = useRouter();
  const [navigating, setNavigating] = useState(false);

  async function onClick(e: React.MouseEvent) {
    if (isRead || navigating || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setNavigating(true);
    await fetch("/api/notifications", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    }).catch(() => undefined);
    router.push(href);
    // Refresh after navigation lands so the header bell count drops the read item.
    setTimeout(() => router.refresh(), 350);
  }

  return (
    <Link href={href} onClick={onClick} {...rest}>
      {children}
    </Link>
  );
}

export function MarkAllReadButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function markAll() {
    if (busy) return;
    setBusy(true);
    try {
      await fetch("/api/notifications", { method: "POST" }).catch(() => undefined);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }
  return (
    <button type="button" onClick={markAll} disabled={busy} className="text-[13.5px] text-tx-body hover:text-tx-primary transition-colors duration-state min-h-[44px] px-2 disabled:opacity-50">
      {busy ? "Marking..." : "Mark all read"}
    </button>
  );
}
