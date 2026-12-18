"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Provider = "github" | "google";
const LABEL: Record<Provider, string> = { github: "GitHub", google: "Google" };

/** Unlink a linked OAuth identity (GitHub or Google) from the signed-in profile. */
export function DisconnectGithubButton({ provider = "github" }: { provider?: Provider }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const name = LABEL[provider];

  async function disconnect() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/auth/oauth/link", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ provider }),
      });
      if (res.ok) router.refresh();
    } catch {
      /* keep linked state */
    } finally {
      setBusy(false);
      setConfirm(false);
    }
  }

  if (!confirm) {
    return (
      <button
        type="button"
        onClick={() => setConfirm(true)}
        className="inline-flex items-center justify-center px-4 rounded-btn min-h-[44px] text-[14px] font-semibold border border-line-input text-tx-body hover:text-tx-primary hover:border-line-emphasis transition-colors duration-state"
      >
        Disconnect {name}
      </button>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 flex-wrap">
      <span className="text-[13px] text-tx-body">Unlink? {name} sign-in will start a fresh profile next time.</span>
      <button
        type="button"
        onClick={disconnect}
        disabled={busy}
        className="inline-flex items-center justify-center px-3.5 rounded-btn min-h-[40px] text-[13.5px] font-semibold border border-line-input transition-colors duration-state disabled:opacity-60"
        style={{ color: "var(--badge-error-text)" }}
      >
        {busy ? "Unlinking…" : "Yes, unlink"}
      </button>
      <button type="button" onClick={() => setConfirm(false)} className="text-[13px] text-tx-meta hover:text-tx-primary min-h-[40px] px-2 transition-colors duration-state">
        Keep linked
      </button>
    </span>
  );
}
