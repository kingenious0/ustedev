"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * Renders children into the AppShell right rail on lg screens (>=1024px),
 * inline (below the main column) on smaller screens. SSR/initial render is inline.
 */
export function RailSlot({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setTarget(mq.matches ? document.getElementById("shell-right-rail") : null);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  if (target) return createPortal(children, target);
  return <div className="flex flex-col gap-4 mt-6 lg:hidden">{children}</div>;
}
