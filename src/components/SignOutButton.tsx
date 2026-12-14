"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { revokePushToken } from "./NativePush";

export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function out() {
    setBusy(true);
    await revokePushToken();
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.push("/login");
    router.refresh();
  }
  return (
    <button type="button" onClick={out} disabled={busy} className="text-[14px] min-h-[44px] px-2 transition-colors duration-state hover:brightness-110" style={{ color: "var(--badge-error-text)" }}>
      {busy ? "Signing out..." : "Sign out"}
    </button>
  );
}
