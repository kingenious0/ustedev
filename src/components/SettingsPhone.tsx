"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Field, inputCls } from "./ui";
import { normalizePhone } from "@/lib/validation";

export function SettingsPhone({ maskedPhone, verified }: { maskedPhone: string | null; verified: boolean }) {
  const router = useRouter();
  const [phoneLocal, setPhoneLocal] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const phone = normalizePhone("+233" + phoneLocal.trim());
    if (!phone) { setError("Enter a valid Ghana phone number."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/change-phone", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not update your phone."); return; }
      setSent(data.maskedPhone ?? null);
      router.push(`/verify?m=${encodeURIComponent(data.maskedPhone ?? "")}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-surface border border-line rounded-card p-4 flex flex-col gap-4">
      <div>
        <h2 className="font-semibold text-tx-strong text-[15px]">Phone number</h2>
        <p className="text-[13.5px] text-tx-meta mt-1">
          {maskedPhone ? <>Current: <span className="text-tx-primary">{maskedPhone}</span> {verified ? "(verified)" : "(not verified yet)"}</> : "No phone number on this account yet. Add one for verification and password recovery."}
        </p>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Field label="New phone number" htmlFor="set-phone" helper="With +233. We will send a 6-digit code here.">
          <div className="flex items-center border border-line-input bg-canvas rounded-btn px-3.5 min-h-[44px] focus-within:border-accent transition-colors duration-state max-w-[360px]">
            <span className="text-tx-primary text-[15px] select-none mr-2.5 pr-2.5 border-r border-line-input" aria-hidden="true">+233</span>
            <input id="set-phone" value={phoneLocal} onChange={(e) => setPhoneLocal(e.target.value.replace(/[^\d]/g, "").slice(0, 9))} inputMode="tel" maxLength={9} placeholder="24 000 0000" className="flex-1 min-w-0 bg-transparent border-0 focus:outline-none text-[15px] text-tx-primary placeholder:text-tx-meta" />
          </div>
        </Field>
        <Field label="Your password" htmlFor="set-pw" helper="Required before we change the number.">
          <input id="set-pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className={inputCls + " max-w-[360px]"} />
        </Field>
        {error && <p className="text-[13px]" style={{ color: "var(--badge-error-text)" }} role="alert">{error}</p>}
        {sent && <p className="text-[13px] text-tx-meta">Code sent to {sent}. Check your phone, then verify.</p>}
        <div>
          <button type="submit" disabled={busy} className="bg-accent text-on-accent font-semibold text-[14px] px-4 py-2 rounded-btn min-h-[44px] disabled:opacity-50 hover:brightness-110 transition duration-state">
            {busy ? "Sending code..." : maskedPhone ? "Change phone number" : "Add phone number"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function out() {
    setBusy(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.push("/login");
    router.refresh();
  }
  return (
    <button type="button" onClick={out} disabled={busy} className="text-[14px] min-h-[44px] px-2 transition-colors duration-state hover:brightness-110" style={{ color: "var(--badge-error-text)" }}>
      {busy ? "Signing out..." : "Sign out"}
    </button>
  );
}
