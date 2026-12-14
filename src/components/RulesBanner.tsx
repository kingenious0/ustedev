"use client";

import { useState } from "react";
import { Icon } from "./icons";

/**
 * Subtle "Read the ground rules" expander shown under the Secrets composer.
 * Closed by default; merges the old Ground rules + Why anonymous rail cards
 * into one small banner so mobile feeds don't end with two tall cards.
 */
export function RulesBanner() {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-card border border-line bg-surface">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="rules-banner-body"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-2 px-4 min-h-[44px] text-[13px] text-tx-meta hover:text-tx-primary transition-colors duration-state"
      >
        <span className="flex-1 text-left">Read the ground rules</span>
        <span aria-hidden="true" className={`transition-transform duration-state ${open ? "rotate-180" : ""}`}>
          <Icon name="chevronDown" size={15} />
        </span>
      </button>
      {open && (
        <div id="rules-banner-body" className="px-4 pb-3.5 flex flex-col gap-2.5">
          <p className="text-[13px] leading-[19px] text-tx-body">
            No names, no targets, no doxxing. Reports are reviewed by moderators, and admins can see who posted what — so keep it honest, not cruel.
          </p>
          <p className="text-[13px] leading-[19px] text-tx-body">
            Some things are easier to say when nobody can tie them to you. Replies stay anonymous too.
          </p>
        </div>
      )}
    </div>
  );
}
