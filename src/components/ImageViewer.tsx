"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Avatar } from "./Avatar";
import { Icon } from "./icons";

/**
 * Profile picture with a full-screen viewer: tap/click (or Enter/Space)
 * opens the image uncropped over a dim backdrop; ×, backdrop tap, or
 * Escape closes it. Falls back to a plain avatar when there is no photo.
 */
export function ProfilePicture({
  username,
  url,
  size = 64,
  fontSize,
}: {
  username: string;
  url?: string | null;
  size?: number;
  fontSize?: number;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  if (!url) {
    return <Avatar username={username} url={null} size={size} fontSize={fontSize} />;
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`View ${username}'s profile picture`}
        className="block rounded-full cursor-zoom-in transition-opacity duration-state hover:opacity-90"
      >
        <Avatar username={username} url={url} size={size} fontSize={fontSize} />
      </button>

      {open && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${username}'s profile picture`}
          className="fixed inset-0 z-[70] flex flex-col bg-black/95"
          onClick={close}
        >
          <div className="flex items-center justify-between gap-3 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2">
            <p className="font-mono text-[12px] text-tx-meta truncate">@{username}</p>
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label="Close profile picture viewer"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] shrink-0 text-tx-body hover:text-tx-strong transition-colors duration-state"
            >
              <Icon name="x" size={20} />
            </button>
          </div>
          <div className="flex-1 min-h-0 grid place-items-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={`${username}'s profile picture`}
              className="pop-in max-w-full max-h-full object-contain rounded-[12px] select-none"
              draggable={false}
            />
          </div>
        </div>
      , document.body)}
    </>
  );
}
