"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Collision-aware popover menu, portalled to document.body so no
 * overflow-hidden ancestor can clip it.
 * - End-aligned to the trigger, flipped above when space runs out.
 * - Always fully inside the viewport (12px collision padding), any width.
 * - Fixed width capped at min(240px, 100vw - 24px); scrolls internally.
 * - Item helper `menuItemCls` keeps 44px touch targets.
 */
export function AnchoredMenu({
  open,
  anchorRef,
  onClose,
  children,
  label,
}: {
  open: boolean;
  anchorRef: React.RefObject<HTMLElement | null>;
  onClose: () => void;
  children: React.ReactNode;
  label: string;
}) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);

  const place = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const pad = 12;
    const r = anchor.getBoundingClientRect();
    const width = Math.min(240, window.innerWidth - pad * 2);
    const menuH = Math.min(menuRef.current?.offsetHeight ?? 280, window.innerHeight - pad * 2);
    // End-align to the trigger, then clamp to the viewport.
    let left = r.right - width;
    left = Math.max(pad, Math.min(left, window.innerWidth - width - pad));
    // Prefer below; flip above when it doesn't fit.
    let top = r.bottom + 6;
    if (top + menuH > window.innerHeight - pad) {
      const above = r.top - menuH - 6;
      top = above >= pad ? above : Math.max(pad, window.innerHeight - menuH - pad);
    }
    setPos({ top, left, width });
  }, [anchorRef]);

  useLayoutEffect(() => {
    if (!open) { setPos(null); return; }
    place();
    // Re-place after content renders (height known) and on any layout change.
    const raf = requestAnimationFrame(place);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector<HTMLElement>("[data-menu-first]")?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <>
      <button type="button" aria-label="Close menu" className="fixed inset-0 z-[59] cursor-default" onClick={onClose} />
      <div
        ref={menuRef}
        role="menu"
        aria-label={label}
        className="pop-in fixed z-[60] bg-surface border border-line rounded-card p-1.5 flex flex-col overflow-y-auto"
        style={{
          top: pos?.top ?? 0,
          left: pos?.left ?? 0,
          width: pos?.width ?? 240,
          maxHeight: "min(70vh, calc(100dvh - 24px))",
          visibility: pos ? "visible" : "hidden",
        }}
      >
        {children}
      </div>
    </>,
    document.body,
  );
}

/** Shared menu-item styles: ≥44px touch target on every screen. */
export const menuItemCls =
  "w-full text-left px-3 rounded-btn text-[14px] leading-[20px] text-tx-body hover:bg-raised hover:text-tx-primary transition-colors duration-state min-h-[44px] inline-flex items-center gap-2";
