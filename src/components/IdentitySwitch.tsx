"use client";

import { useEffect } from "react";
import { Icon } from "./icons";

/**
 * Identity controls for the anonymous-by-default upgrade.
 * Default state everywhere is anonymous; "Post as me" is opt-in per post/comment and resets on unmount.
 */

/** While a composer is open, PostHog capturing pauses so identity-linked analytics never touches anonymous composition. */
export function useAnonymousCaptureGuard(active = true) {
  useEffect(() => {
    if (!active) return;
    const ph = (window as unknown as { posthog?: { opt_out_capturing?: () => void; opt_in_capturing?: () => void } }).posthog;
    ph?.opt_out_capturing?.();
    return () => { ph?.opt_in_capturing?.(); };
  }, [active]);
}

/** Amber inline warning shown when posting under a real name (fades in via pop-in; founder-specified colours). */
export function IdentityWarning({ strong = false }: { strong?: boolean }) {
  return (
    <p
      className="pop-in flex items-center gap-2 text-[13px] leading-[18px] px-3 py-2 rounded-btn border"
      style={{ background: "#2a2110", borderColor: "#4a3a14", color: "var(--badge-collab-text)" }}
      role="status"
    >
      <Icon name="eye" size={15} className="shrink-0" />
      {strong ? "This will reveal you as the author of this post." : "Everyone will know you posted this."}
    </p>
  );
}

function SwitchToggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative w-10 h-5 rounded-full shrink-0 transition-colors duration-state ${checked ? "bg-accent" : "bg-raised border border-line-input"}`}
    >
      <span className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full transition-transform duration-state ${checked ? "translate-x-[22px] bg-on-accent" : "translate-x-0.5 bg-tx-meta"}`} />
    </button>
  );
}

/** Composer identity row: anonymous explanation + "Post as @username" switch + warning. */
export function PostAsMeSwitch({
  username,
  checked,
  onChange,
}: {
  username: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className="flex items-center gap-2 text-[13px] leading-[18px] text-tx-body min-w-0">
          <Icon name="eyeOff" size={15} className="text-tx-meta shrink-0" />
          <span className="min-w-0">Posting anonymously. You&apos;ll appear as a random Anonymous name.</span>
        </p>
        <span className="inline-flex items-center gap-2 shrink-0">
          <span className="text-[13px] font-medium text-tx-primary">Post as @{username}</span>
          <SwitchToggle checked={checked} onChange={onChange} label={`Post as @${username}`} />
        </span>
      </div>
      {checked && <IdentityWarning />}
    </div>
  );
}

/** Compact comment identity chip: "Anonymous" ⇄ "@username". */
export function CommentIdentityChip({
  username,
  postAsMe,
  onToggle,
}: {
  username: string;
  postAsMe: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={postAsMe}
      onClick={onToggle}
      className={`inline-flex items-center gap-1.5 px-2.5 rounded-full border text-[12px] leading-[16px] min-h-[28px] transition-colors duration-state ${
        postAsMe
          ? "text-accent"
          : "text-tx-body hover:text-tx-primary"
      }`}
      style={postAsMe ? { background: "var(--badge-collab-bg)", borderColor: "var(--badge-collab-border)" } : { borderColor: "var(--border-input)", background: "var(--canvas)" }}
    >
      <Icon name={postAsMe ? "user" : "ghost"} size={13} />
      {postAsMe ? `@${username}` : "Anonymous"}
    </button>
  );
}
