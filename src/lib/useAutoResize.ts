"use client";

import { useEffect, useRef } from "react";

/** Writing boxes grow with their content up to this height, then scroll inside. */
export const TEXTAREA_MAX_HEIGHT = 400;

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

/**
 * Auto-grows a textarea to fit `value` — capped at TEXTAREA_MAX_HEIGHT, after
 * which it scrolls internally — and re-runs on mount so edit forms open at the
 * full size of their content instead of collapsing to `rows`.
 *
 * On touch devices it also scrolls the box into view when the mobile keyboard
 * opens (focus + visualViewport resize), so it never hides behind the keyboard
 * or the fixed bottom tab bar (see `scroll-margin-bottom` in globals.css).
 *
 * Pair with `resize-none` so a manual resize handle can't fight the sizing.
 */
export function useAutoResize(value: string) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const fitRef = useRef<() => void>(() => {});

  // Grow/shrink with the content on mount and every keystroke.
  useEffect(() => {
    const ta = ref.current;
    if (!ta) return;
    const fit = () => {
      ta.style.height = "auto";
      const cs = window.getComputedStyle(ta);
      const border = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
      // ceil: scrollHeight can round down and clip the last line's descenders.
      const natural = Math.ceil(ta.scrollHeight) + border;
      ta.style.height = `${Math.min(natural, TEXTAREA_MAX_HEIGHT)}px`;
      ta.style.overflowY = natural > TEXTAREA_MAX_HEIGHT ? "auto" : "hidden";
    };
    fitRef.current = fit;
    fit();
  }, [value]);

  // One-time: re-fit after the webfont swaps in (line metrics change), and
  // keyboard handling for touch devices.
  useEffect(() => {
    const ta = ref.current;
    if (!ta) return;
    let alive = true;
    let timer = 0;

    document.fonts?.ready.then(() => { if (alive) fitRef.current(); }).catch(() => {});

    const reveal = () => {
      window.clearTimeout(timer);
      // Wait for the keyboard to start opening, then make sure we're visible.
      timer = window.setTimeout(() => {
        if (alive) ta.scrollIntoView({ block: "nearest", behavior: scrollBehavior() });
      }, 300);
    };
    const onViewportResize = () => {
      if (alive && document.activeElement === ta) {
        ta.scrollIntoView({ block: "nearest", behavior: scrollBehavior() });
      }
    };

    if (window.matchMedia("(pointer: coarse)").matches) {
      ta.addEventListener("focus", reveal);
      window.visualViewport?.addEventListener("resize", onViewportResize);
    }

    return () => {
      alive = false;
      window.clearTimeout(timer);
      ta.removeEventListener("focus", reveal);
      window.visualViewport?.removeEventListener("resize", onViewportResize);
    };
  }, []);

  return ref;
}
