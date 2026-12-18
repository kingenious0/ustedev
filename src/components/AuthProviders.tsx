"use client";

import { useState, type ReactNode } from "react";
import { GithubAuthButton, GoogleAuthButton } from "./AuthShell";

/**
 * OAuth-first auth block: provider buttons, an optional note, then a quiet
 * "Use email instead" toggle that reveals the email form (collapsed by
 * default). The form itself stays owned by the page, so validation and
 * submit behaviour are unchanged when revealed.
 */
export function AuthProviders({
  children,
  note,
  defaultOpen = false,
}: {
  children: ReactNode;
  note?: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <>
      <div className="mt-6 flex flex-col gap-3">
        <GoogleAuthButton />
        <GithubAuthButton />
      </div>
      {note && <p className="mt-3 text-[11.5px] leading-[16px] text-tx-meta">{note}</p>}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="email-auth-form"
        className="mt-4 inline-flex items-center min-h-[44px] text-[13.5px] text-tx-meta hover:text-tx-primary transition-colors duration-state"
      >
        {open ? "Hide email form" : "Use email instead"}
      </button>
      {open && <div id="email-auth-form">{children}</div>}
    </>
  );
}
