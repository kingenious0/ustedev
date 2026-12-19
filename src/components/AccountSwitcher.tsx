"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export interface SwitchAccounts {
  founder: { id: string; username: string };
  personas: { id: string; username: string }[];
  bots: { id: string; username: string }[];
}

const COOKIE = "ustedev_act_as";

function readCookie(): string {
  if (typeof document === "undefined") return "";
  const m = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : "";
}
function writeCookie(value: string) {
  document.cookie = value
    ? `${COOKIE}=${encodeURIComponent(value)}; path=/; max-age=2592000; samesite=lax`
    : `${COOKIE}=; path=/; max-age=0; samesite=lax`;
}

/**
 * Admin Account Switcher (admin/founder only). Changes which account new
 * posts/comments/votes are attributed to WITHOUT touching the auth session.
 * Persisted in a cookie; every override is audited server-side.
 */
export function AccountSwitcher({ accounts, compact = false }: { accounts: SwitchAccounts | null; compact?: boolean }) {
  const router = useRouter();
  const [actingAs, setActingAs] = useState<string>("");

  useEffect(() => {
    const id = readCookie();
    if (id && id !== accounts?.founder.id) setActingAs(id);
  }, [accounts?.founder.id]);

  if (!accounts) return null;

  const all = [...accounts.personas, ...accounts.bots];
  const current = all.find((a) => a.id === actingAs);
  const selectedLabel = current ? `@${current.username}` : `@${accounts.founder.username}`;
  const isBotSelected = !!current && accounts.bots.some((b) => b.id === current.id);

  function onChange(id: string) {
    writeCookie(id);
    setActingAs(id);
    router.refresh();
  }

  return (
    <div className={`flex items-center gap-2 min-w-0 ${compact ? "flex-wrap" : ""}`}>
      <label htmlFor={`act-as-${compact ? "m" : "d"}`} className="sr-only">Post as</label>
      <select
        id={`act-as-${compact ? "m" : "d"}`}
        value={actingAs}
        onChange={(e) => onChange(e.target.value)}
        className="bg-canvas border border-line-input rounded-btn text-[13px] text-tx-body min-h-[32px] px-2 max-w-[190px] focus:border-accent focus:outline-none transition-colors duration-state"
        aria-label="Post as account"
      >
        <option value="">Post as: @{accounts.founder.username}</option>
        {accounts.personas.length > 0 && (
          <optgroup label="Manual personas">
            {accounts.personas.map((p) => <option key={p.id} value={p.id}>@{p.username}</option>)}
          </optgroup>
        )}
        {accounts.bots.length > 0 && (
          <optgroup label="Like-only bots (vote only)">
            {accounts.bots.map((b) => <option key={b.id} value={b.id}>@{b.username}</option>)}
          </optgroup>
        )}
      </select>
      {current && (
        <span
          className="inline-flex items-center gap-1 px-2 min-h-[26px] rounded-badge text-[11.5px] border"
          style={{ background: "#2a2110", borderColor: "#4a3a14", color: "var(--badge-collab-text)" }}
          role="status"
        >
          Acting as {selectedLabel}{isBotSelected ? " · vote only" : ""}
        </span>
      )}
      {current && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="text-[12px] text-tx-meta hover:text-tx-primary min-h-[32px] px-1.5 transition-colors duration-state whitespace-nowrap"
        >
          Switch back to @{accounts.founder.username}
        </button>
      )}
    </div>
  );
}
