"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthShell, authInputCls, authHelperCls } from "@/components/AuthShell";
import { OtpInput } from "@/components/OtpInput";
import { Field } from "@/components/ui";
import { normalizePhone } from "@/lib/validation";

function VerifyInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const username = searchParams.get("u") ?? "";
  const masked = searchParams.get("m") ?? "";
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(60);
  const [changeOpen, setChangeOpen] = useState(false);
  const [newPhone, setNewPhone] = useState("");
  const [changePw, setChangePw] = useState("");

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  async function resend() {
    setError("");
    const res = await fetch("/api/auth/resend", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username: username || undefined }),
    }).catch(() => null);
    if (res?.ok) setResendIn(60);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (code.length !== 6) { setError("Enter the 6-digit code."); return; }
    if (username && !password) { setError("Enter your password to finish signing in."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ username: username || undefined, code, password: password || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "That code doesn't match."); return; }
      router.push("/");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function changeNumber(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const phone = normalizePhone("+233" + newPhone.trim());
    if (!phone) { setError("Enter a valid Ghana phone number."); return; }
    try {
      const res = await fetch("/api/auth/change-phone", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ phone, password: changePw, ...(username ? { username } : {}) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not change the number."); return; }
      setCode("");
      setChangeOpen(false);
      setResendIn(60);
      router.replace(`/verify?u=${encodeURIComponent(username)}&m=${encodeURIComponent(data.maskedPhone ?? "")}`);
    } catch {
      setError("Could not change the number.");
    }
  }

  return (
    <AuthShell>
      <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-tx-strong mt-3.5">Check your phone</h1>
      <p className="text-[14.5px] text-tx-body mt-1">
        We sent a 6-digit code{masked ? <> to <span className="text-tx-primary">{masked}</span></> : " to your phone"}.
      </p>

      <form onSubmit={submit} className="flex flex-col gap-4 mt-7">
        <OtpInput value={code} onChange={setCode} />
        {username && (
          <Field label="Password" htmlFor="vf-password" helper="Enter your password to finish signing in.">
            <input id="vf-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className={authInputCls} placeholder="your password" />
          </Field>
        )}
        {error && <p className="text-[13px]" style={{ color: "var(--badge-error-text)" }} role="alert">{error}</p>}
        <button type="submit" disabled={busy || code.length !== 6} className="w-full bg-accent text-on-accent font-semibold text-[15px] px-4 py-3 rounded-btn min-h-[48px] disabled:opacity-50 hover:brightness-110 transition duration-state">
          {busy ? "Verifying..." : "Verify and continue"}
        </button>
      </form>

      {!changeOpen ? (
        <>
          <p className="text-[14px] text-tx-body mt-[18px]">
            Didn&apos;t get it?{" "}
            {resendIn > 0 ? (
              <span className="text-tx-meta">Resend code in 0:{String(resendIn).padStart(2, "0")}</span>
            ) : (
              <button type="button" onClick={resend} className="text-accent font-medium hover:brightness-110 min-h-[44px] px-1">Resend code</button>
            )}
          </p>
          <p className="text-[13.5px] text-tx-body mt-1">
            Wrong number?{" "}
            <button type="button" onClick={() => setChangeOpen(true)} className="font-medium text-tx-primary hover:text-accent transition-colors duration-state min-h-[44px] px-1">Change it</button>
          </p>
        </>
      ) : (
        <form onSubmit={changeNumber} className="flex flex-col gap-4 mt-6 border-t border-line pt-5">
          <Field label="New phone number" htmlFor="vf-newphone" helper="With +233. A new code will be sent here.">
            <div className="flex items-center border border-line-input bg-canvas rounded-btn px-3.5 min-h-[44px] focus-within:border-accent transition-colors duration-state">
              <span className="text-tx-primary text-[15px] select-none mr-2.5 pr-2.5 border-r border-line-input" aria-hidden="true">+233</span>
              <input id="vf-newphone" value={newPhone} onChange={(e) => setNewPhone(e.target.value.replace(/[^\d]/g, "").slice(0, 9))} inputMode="tel" maxLength={9} placeholder="24 000 0000" className="flex-1 min-w-0 bg-transparent border-0 focus:outline-none text-[15px] text-tx-primary placeholder:text-tx-meta" />
            </div>
          </Field>
          <Field label="Your password" htmlFor="vf-changepw" helper="Required before we change the number.">
            <input id="vf-changepw" type="password" value={changePw} onChange={(e) => setChangePw(e.target.value)} autoComplete="current-password" className={authInputCls} />
          </Field>
          <div className="flex items-center gap-3">
            <button type="submit" className="bg-accent text-on-accent font-semibold text-[14px] px-4 py-2.5 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state">Send code to new number</button>
            <button type="button" onClick={() => setChangeOpen(false)} className="text-[13.5px] text-tx-meta hover:text-tx-primary min-h-[44px] px-2">Cancel</button>
          </div>
          <p className={authHelperCls}>Don&apos;t have this account yet?</p>
        </form>
      )}
    </AuthShell>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<AuthShell><p className="text-tx-meta text-[14px] mt-6">Loading...</p></AuthShell>}>
      <VerifyInner />
    </Suspense>
  );
}
