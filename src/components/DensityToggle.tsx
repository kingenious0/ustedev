"use client";

import { useEffect, useState } from "react";
import { Icon } from "./icons";

const KEY = "ustedev:density";

export function DensityToggle() {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    let stored = false;
    try {
      stored = localStorage.getItem(KEY) === "compact";
      document.documentElement.dataset.density = stored ? "compact" : "comfortable";
    } catch { /* ignore */ }
    setCompact(stored);
  }, []);

  function toggle() {
    const next = !compact;
    setCompact(next);
    document.documentElement.dataset.density = next ? "compact" : "comfortable";
    try { localStorage.setItem(KEY, next ? "compact" : "comfortable"); } catch { /* ignore */ }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={compact}
      aria-label={compact ? "Comfortable density" : "Compact density"}
      title={compact ? "Comfortable density" : "Compact density"}
      className={`inline-flex items-center justify-center min-w-[32px] min-h-[32px] rounded-btn border transition-colors duration-state ${
        compact ? "text-accent border-line-emphasis bg-raised" : "text-tx-meta border-transparent hover:text-tx-primary hover:bg-raised"
      }`}
    >
      <Icon name="rows" size={17} />
    </button>
  );
}
