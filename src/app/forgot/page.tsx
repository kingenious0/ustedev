"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthShell, authInputCls, authHelperCls } from "@/components/AuthShell";
import { OtpInput } from "@/components/OtpInput";
import { Field } from "@/components/ui";
import { passwordRules } from "@/lib/validation";

export default function ForgotPage() {
  const router = useRouter();
  const [step, setStep] = useState<"request" | "reset" | "done">("request");
  const [identifier, setIdentifier] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const rules = passwordRules(newPassword);

  async function requestCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim() }),
      });
      if (!res.ok) { setError("Something went wrong. Try again."); return; }
      setStep("reset");
    } finally {
      setBusy(false);
    }
  }

  async function reset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (code.length !== 6) { setError("Enter the 6-digit code."); return; }
    if (!(rules.length && rules.number && rules.symbol)) { setError("Password needs 8+ characters, 1 number, 1 symbol."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/forgot", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), code, new_password: newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "That code doesn't match."); return; }
      setStep("done");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-tx-strong mt-3.5">Forgot password</h1>

      {step === "request" && (
        <>
          <p className="text-[14.5px] text-tx-body mt-1">We&apos;ll send a 6-digit code to the phone on your account.</p>
          <form onSubmit={requestCode} className="flex flex-col gap-4 mt-6">
            <Field label="Username or index number" htmlFor="fp-id">
              <input id="fp-id" value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="kwame" autoComplete="username" className={authInputCls} required />
            </Field>
            {error && <p className="text-[13px]" style={{ color: "var(--badge-error-text)" }} role="alert">{error}</p>}
            <button type="submit" disabled={busy || !identifier.trim()} className="w-full bg-accent text-on-accent font-semibold text-[15px] px-4 py-3 rounded-btn min-h-[48px] disabled:opacity-50 hover:brightness-110 transition duration-state">
              {busy ? "Sending..." : "Send code"}
            </button>
          </form>
          <p className={authHelperCls + " mt-4"}>If that account exists and has a phone number, a code is on its way. It expires in 10 minutes.</p>
        </>
      )}

      {step === "reset" && (
        <>
          <p className="text-[14.5px] text-tx-body mt-1">Enter the code from your phone, then choose a new password.</p>
          <form onSubmit={reset} className="flex flex-col gap-4 mt-6">
            <OtpInput value={code} onChange={setCode} />
            <div>
              <label htmlFor="fp-newpw" className="block text-[13px] font-medium text-tx-primary mb-1.5">New password</label>
              <input id="fp-newpw" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" placeholder="8+ characters" className={authInputCls} />
              <div className="flex items-center gap-3.5 mt-2 flex-wrap">
                <span className="font-mono text-[12px]" style={rules.length ? { color: "var(--badge-shipped-text)" } : undefined}>{rules.length ? "✓ " : ""}8+ characters</span>
                <span className="font-mono text-[12px]" style={rules.number ? { color: "var(--badge-shipped-text)" } : undefined}>{rules.number ? "✓ " : ""}one number</span>
                <span className="font-mono text-[12px]" style={rules.symbol ? { color: "var(--badge-shipped-text)" } : undefined}>{rules.symbol ? "✓ " : ""}one symbol</span>
              </div>
            </div>
            {error && <p className="text-[13px]" style={{ color: "var(--badge-error-text)" }} role="alert">{error}</p>}
            <button type="submit" disabled={busy} className="w-full bg-accent text-on-accent font-semibold text-[15px] px-4 py-3 rounded-btn min-h-[48px] disabled:opacity-50 hover:brightness-110 transition duration-state">
              {busy ? "Resetting..." : "Reset password"}
            </button>
            <button type="button" onClick={() => setStep("request")} className="text-[13.5px] text-tx-meta hover:text-tx-primary min-h-[44px]">Use a different account</button>
          </form>
        </>
      )}

      {step === "done" && (
        <div className="mt-6">
          <p className="text-[15px] leading-[23px] text-tx-body">Password reset. Sign in with your new password.</p>
          <button
            type="button"
            onClick={() => router.push("/login")}
            className="mt-5 w-full bg-accent text-on-accent font-semibold text-[15px] px-4 py-3 rounded-btn min-h-[48px] hover:brightness-110 transition duration-state"
          >
            Sign in
          </button>
          <p className="text-center mt-4">
            <Link href="/login" className="sr-only">Sign in</Link>
          </p>
        </div>
      )}
    </AuthShell>
  );
}
