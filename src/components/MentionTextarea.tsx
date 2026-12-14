"use client";

import { useEffect, useState } from "react";
import { Avatar } from "./Avatar";
import { useAutoResize } from "@/lib/useAutoResize";

interface MentionUser { id: string; username: string; avatar_url?: string }
interface TokenState { query: string; start: number; end: number }

export function MentionTextarea({
  id,
  value,
  onChange,
  placeholder,
  rows = 3,
  maxLength,
  className = "",
  ariaLabel,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  className?: string;
  ariaLabel?: string;
}) {
  const taRef = useAutoResize(value);
  const [token, setToken] = useState<TokenState | null>(null);
  const [users, setUsers] = useState<MentionUser[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  function detect() {
    const ta = taRef.current;
    if (!ta) return;
    const pos = ta.selectionStart ?? ta.value.length;
    const before = ta.value.slice(0, pos);
    const m = before.match(/@([a-z0-9_]*)$/i);
    if (!m) {
      setToken(null);
      setOpen(false);
      return;
    }
    const at = pos - m[1].length - 1;
    const prevChar = at > 0 ? before[at - 1] : "";
    if (prevChar && /[a-z0-9_@]/i.test(prevChar)) {
      setToken(null);
      setOpen(false);
      return;
    }
    setToken({ query: m[1].toLowerCase(), start: at, end: pos });
    setOpen(true);
    setActive(0);
  }

  useEffect(() => {
    if (!token || token.query.length < 1) {
      setUsers([]);
      return;
    }
    let cancelled = false;
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/users/search?q=${encodeURIComponent(token.query)}`);
        const data = await res.json().catch(() => null);
        if (!cancelled && res.ok && data) setUsers(data.users ?? []);
      } catch { /* ignore */ }
    }, 150);
    return () => { cancelled = true; clearTimeout(t); };
  }, [token?.query]); // eslint-disable-line react-hooks/exhaustive-deps

  function selectUser(u: MentionUser) {
    if (!token) return;
    const before = value.slice(0, token.start);
    const after = value.slice(token.end);
    const inserted = `@${u.username} `;
    const next = before + inserted + after;
    onChange(next);
    setOpen(false);
    setToken(null);
    requestAnimationFrame(() => {
      const ta = taRef.current;
      if (!ta) return;
      const caret = before.length + inserted.length;
      ta.focus();
      try { ta.setSelectionRange(caret, caret); } catch { /* ignore */ }
    });
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (!open) return;
    if (e.key === "ArrowDown" && users.length > 0) {
      e.preventDefault();
      setActive((a) => (a + 1) % users.length);
    } else if (e.key === "ArrowUp" && users.length > 0) {
      e.preventDefault();
      setActive((a) => (a - 1 + users.length) % users.length);
    } else if ((e.key === "Enter" || e.key === "Tab") && users.length > 0) {
      e.preventDefault();
      selectUser(users[active] ?? users[0]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  }

  const showDropdown = open && token;

  return (
    <div className="relative">
      <textarea
        ref={taRef}
        id={id}
        aria-label={ariaLabel}
        value={value}
        placeholder={placeholder}
        rows={rows}
        maxLength={maxLength}
        onChange={(e) => { onChange(e.target.value); requestAnimationFrame(detect); }}
        onSelect={detect}
        onClick={detect}
        onKeyUp={(e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "Home" || e.key === "End") requestAnimationFrame(detect); }}
        onKeyDown={onKeyDown}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        className={`resize-none max-h-[400px] overflow-y-auto ${className}`}
      />
      {showDropdown && (
        <div
          role="listbox"
          aria-label="Mention suggestions"
          className="absolute left-0 top-full mt-1 z-30 w-[260px] max-w-full bg-surface border border-line rounded-card overflow-hidden"
        >
          {token.query.length === 0 ? (
            <p className="px-3 py-2.5 text-[12.5px] text-tx-meta">Keep typing to search people</p>
          ) : users.length === 0 ? (
            <p className="px-3 py-2.5 text-[12.5px] text-tx-meta">No people match &ldquo;@{token.query}&rdquo;</p>
          ) : (
            users.map((u, i) => (
              <button
                key={u.id}
                type="button"
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => { e.preventDefault(); selectUser(u); }}
                onMouseEnter={() => setActive(i)}
                className={`w-full flex items-center gap-2.5 px-3 min-h-[44px] text-left transition-colors duration-state ${i === active ? "bg-raised" : ""}`}
              >
                <Avatar username={u.username} url={u.avatar_url} size={24} />
                <span className="font-mono text-[12px] text-tx-primary">@{u.username}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
