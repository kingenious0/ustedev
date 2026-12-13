"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function UnhideButton({ targetType, targetId }: { targetType: string; targetId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      aria-label="Unhide this item"
      onClick={async () => {
        setBusy(true);
        try {
          const res = await fetch("/api/hidden", {
            method: "DELETE",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ target_type: targetType, target_id: targetId }),
          });
          if (res.ok) {
            try { localStorage.removeItem("ustedev:hidden"); } catch { /* ignore */ }
            router.refresh();
          }
        } finally {
          setBusy(false);
        }
      }}
      className="inline-flex items-center justify-center h-8 px-3 rounded-btn border border-line-input text-[13px] text-tx-body hover:text-tx-primary hover:border-line-emphasis transition-colors duration-state disabled:opacity-50"
    >
      {busy ? "Unhiding..." : "Unhide"}
    </button>
  );
}

export function UnsaveButton({ targetType, targetId }: { targetType: string; targetId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      aria-label="Remove from saved"
      onClick={async () => {
        setBusy(true);
        try {
          const res = await fetch("/api/saves", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ target_type: targetType, target_id: targetId }),
          });
          if (res.ok) router.refresh();
        } finally {
          setBusy(false);
        }
      }}
      className="inline-flex items-center justify-center h-8 px-3 rounded-btn border border-line-input text-[13px] text-tx-body hover:text-tx-primary hover:border-line-emphasis transition-colors duration-state disabled:opacity-50"
    >
      {busy ? "Removing..." : "Remove"}
    </button>
  );
}
