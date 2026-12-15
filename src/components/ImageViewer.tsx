"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Avatar } from "./Avatar";
import { Icon } from "./icons";

/**
 * Full-screen image viewer: uncropped image over a dim backdrop.
 * Close via ×, backdrop tap, or Escape. Body scroll locks while open;
 * focus moves to the close button and back on close.
 */
export function ImageLightbox({
  src,
  alt,
  caption,
  onClose,
}: {
  src: string;
  alt: string;
  caption?: string;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      className="fixed inset-0 z-[70] flex flex-col bg-black/95"
      onClick={onClose}
    >
      <div className="flex items-center justify-between gap-3 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2">
        <p className="font-mono text-[12px] text-tx-meta truncate">{caption ?? alt}</p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close image viewer"
          className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] shrink-0 text-tx-body hover:text-tx-strong transition-colors duration-state"
        >
          <Icon name="x" size={20} />
        </button>
      </div>
      <div className="flex-1 min-h-0 grid place-items-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]" onClick={(e) => e.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          className="pop-in max-w-full max-h-full object-contain rounded-[12px] select-none"
          draggable={false}
        />
      </div>
    </div>,
    document.body,
  );
}

/** An image that opens full-screen on click/tap (posts, secrets, banners). Caller controls sizing via classNames. */
export function ViewableImage({
  src,
  alt,
  caption,
  buttonClassName = "block w-full h-full cursor-zoom-in",
  imgClassName = "w-full h-full object-cover",
  label,
}: {
  src: string;
  alt: string;
  caption?: string;
  buttonClassName?: string;
  imgClassName?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={label ?? `View image full screen${alt ? `: ${alt}` : ""}`}
        className={buttonClassName}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} loading="lazy" decoding="async" className={imgClassName} draggable={false} />
      </button>
      {open && <ImageLightbox src={src} alt={alt} caption={caption} onClose={close} />}
    </>
  );
}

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
  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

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
      {open && (
        <ImageLightbox
          src={url}
          alt={`${username}'s profile picture`}
          caption={`@${username}`}
          onClose={close}
        />
      )}
    </>
  );
}
