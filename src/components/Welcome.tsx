"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Ted } from "./Ted";
import { Icon } from "./icons";

function readSeen(key: string): boolean {
  try { return localStorage.getItem(key) === "1"; } catch { return false; }
}
function markSeen(key: string) {
  try { localStorage.setItem(key, "1"); } catch { /* private mode */ }
}

/**
 * Admin-pinned welcome announcement at the top of the feed.
 * Dismissal is keyed by the announcement's updatedAt, so editing the
 * message in /moderation re-pins it for everyone.
 */
export function WelcomeBanner({ title, body, updatedAt }: { title: string; body: string; updatedAt: string }) {
  const [visible, setVisible] = useState(false);
  const key = `ustedev_announcement_seen:${updatedAt}`;

  useEffect(() => {
    setVisible(!readSeen(key));
  }, [key]);

  if (!visible) return null;

  return (
    <section aria-label="Welcome message" className="pop-in relative bg-surface border border-line rounded-card p-4 mb-4 flex gap-3.5">
      <span className="shrink-0"><Ted state="idle" size={44} /></span>
      <div className="flex-1 min-w-0 pr-1">
        {title.trim() && <h2 className="font-semibold text-tx-strong text-[15px] leading-[21px]">{title}</h2>}
        <p className="text-[14px] leading-[21px] text-tx-body whitespace-pre-wrap mt-0.5">{body}</p>
      </div>
      <button
        type="button"
        aria-label="Dismiss welcome message"
        onClick={() => { markSeen(key); setVisible(false); }}
        className="absolute top-1.5 right-1.5 inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-tx-meta hover:text-tx-primary transition-colors duration-state"
      >
        <Icon name="x" size={16} />
      </button>
    </section>
  );
}

/**
 * First-run welcome modal for brand-new members (shown once per user).
 * Includes the admin's pinned message when one is active, plus three
 * starter actions. Dismissal is remembered per user in localStorage.
 */
export function WelcomeModal({ show, username, userId, message }: { show: boolean; username: string; userId: string; message?: string | null }) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const key = `ustedev_welcome_seen:${userId}`;

  useEffect(() => {
    if (show && !readSeen(key)) setOpen(true);
  }, [show, key]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { markSeen(key); setOpen(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, key]);

  if (!open) return null;

  const steps = [
    { href: "/settings", label: "Complete your profile", desc: "Add your level, department and skills" },
    { href: "/communities", label: "Join a community", desc: "Find your people on campus" },
    { href: "/submit?type=project", label: "Post your first project", desc: "Repo link required — proof of work" },
  ];

  return (
    <div className="fixed inset-0 z-[65] flex items-end sm:items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={`Welcome to UsteDev, ${username}`}>
      <button type="button" aria-label="Close welcome" className="absolute inset-0 bg-black/70 cursor-default" onClick={() => { markSeen(key); setOpen(false); }} />
      <div className="pop-in relative w-full max-w-[420px] bg-surface border border-line rounded-card p-6">
        <div className="flex flex-col items-center text-center">
          <Ted state="idle" size={72} />
          <h2 className="text-[20px] font-semibold text-tx-strong leading-[26px] mt-2">Welcome to UsteDev</h2>
          <p className="font-mono text-[12px] text-tx-meta mt-1">@{username}</p>
          {message?.trim() ? (
            <p className="text-[14px] leading-[21px] text-tx-body whitespace-pre-wrap mt-3">{message}</p>
          ) : (
            <p className="text-[14px] leading-[21px] text-tx-body mt-3">
              The place campus devs show their work. Post a project, find collaborators, and say the honest thing in Secrets.
            </p>
          )}
        </div>

        <div className="flex flex-col divide-y divide-line mt-5 border-t border-line">
          {steps.map((s, i) => (
            <Link
              key={s.href}
              href={s.href}
              onClick={() => markSeen(key)}
              className="flex items-center gap-3 py-3.5 group"
            >
              <span className="w-6 h-6 rounded-full grid place-items-center text-[12px] font-bold text-accent shrink-0" style={{ background: "var(--badge-collab-bg)" }}>{i + 1}</span>
              <span className="flex-1 min-w-0 text-left">
                <span className="block text-[14.5px] font-medium text-tx-primary group-hover:text-accent transition-colors duration-state">{s.label}</span>
                <span className="block text-[12.5px] text-tx-meta">{s.desc}</span>
              </span>
              <Icon name="chevronRight" size={16} className="text-tx-meta shrink-0" />
            </Link>
          ))}
        </div>

        <button
          ref={closeRef}
          type="button"
          onClick={() => { markSeen(key); setOpen(false); }}
          className="mt-4 w-full inline-flex items-center justify-center bg-accent text-on-accent font-semibold text-[15px] px-4 py-3 rounded-btn min-h-[48px] hover:brightness-110 transition duration-state"
        >
          Start exploring
        </button>
      </div>
    </div>
  );
}
