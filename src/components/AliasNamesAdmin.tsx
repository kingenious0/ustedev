"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "./icons";

/**
 * Founder-only alias-name management: add a new food name or deactivate one.
 * Deactivating never changes existing threads (aliases are stored snapshots).
 */
export function AliasNamesAdmin({ initial }: { initial: { name: string; isActive: boolean }[] }) {
  const router = useRouter();
  const [names, setNames] = useState(initial);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function call(method: "POST" | "DELETE", name: string) {
    if (busy) return;
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/moderation/alias-names", {
        method,
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setMsg(data.error || "Could not do that."); return; }
      if (method === "POST") {
        setNames((prev) => {
          const rest = prev.filter((n) => n.name.toLowerCase() !== name.toLowerCase());
          return [...rest, { name, isActive: true }].sort((a, b) => a.name.localeCompare(b.name));
        });
        setInput("");
      } else {
        setNames((prev) => prev.map((n) => (n.name === name ? { ...n, isActive: false } : n)));
      }
      router.refresh();
    } catch {
      setMsg("Could not do that. Check your connection.");
    } finally {
      setBusy(false);
    }
  }

  const activeCount = names.filter((n) => n.isActive).length;

  return (
    <section aria-label="Anonymous alias names" className="bg-surface border border-line rounded-card p-4 mb-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="min-w-0">
          <h2 className="font-semibold text-tx-strong text-[15px]">Anonymous alias names</h2>
          <p className="text-[13px] text-tx-meta mt-0.5">
            {activeCount} active. New names are used in future threads only; deactivating never changes existing ones.
          </p>
        </div>
      </div>
      <form
        className="flex items-center gap-2 mt-3 flex-wrap"
        onSubmit={(e) => { e.preventDefault(); if (input.trim()) void call("POST", input.trim()); }}
      >
        <label htmlFor="alias-new" className="sr-only">New alias name</label>
        <input
          id="alias-new"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. Koko Frost"
          maxLength={48}
          className="flex-1 min-w-[160px] bg-canvas border border-line-input rounded-btn px-3 py-2 text-[14px] text-tx-primary placeholder:text-tx-meta focus:border-accent focus:outline-none min-h-[40px]"
        />
        <button type="submit" disabled={busy || !input.trim()} className="inline-flex items-center justify-center px-4 rounded-btn min-h-[40px] text-[14px] font-semibold bg-accent text-on-accent hover:brightness-110 transition duration-state disabled:opacity-50">
          Add name
        </button>
      </form>
      {msg && <p className="text-[13px] mt-2" style={{ color: "var(--badge-error-text)" }} role="alert">{msg}</p>}
      <div className="flex flex-wrap gap-1.5 mt-3 max-h-[220px] overflow-y-auto">
        {names.map((n) => (
          <span key={n.name} className={`inline-flex items-center gap-1 pl-2.5 pr-1 h-7 rounded-badge border text-[12.5px] ${n.isActive ? "bg-raised border-line text-tx-body" : "bg-canvas border-line-input text-tx-meta line-through"}`}>
            {n.name}
            {n.isActive ? (
              <button type="button" aria-label={`Deactivate ${n.name}`} disabled={busy} onClick={() => void call("DELETE", n.name)} className="inline-flex items-center justify-center w-5 h-5 rounded-[4px] text-tx-meta hover:text-tx-primary hover:bg-surface disabled:opacity-50">
                <Icon name="x" size={12} />
              </button>
            ) : (
              <button type="button" aria-label={`Reactivate ${n.name}`} disabled={busy} onClick={() => void call("POST", n.name)} className="inline-flex items-center justify-center w-5 h-5 rounded-[4px] text-tx-meta hover:text-accent hover:bg-surface disabled:opacity-50">
                <Icon name="plus" size={12} />
              </button>
            )}
          </span>
        ))}
      </div>
    </section>
  );
}
