"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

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
