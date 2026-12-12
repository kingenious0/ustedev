"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthShell, authLabelCls, authInputCls, authHelperCls } from "@/components/AuthShell";
import { Field } from "@/components/ui";
import { USERNAME_RE, STUDENT_ID_RE, passwordRules, normalizePhone } from "@/lib/validation";

export default function SignupPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [studentId, setStudentId] = useState("");
  const [phoneLocal, setPhoneLocal] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const rules = passwordRules(password);
  const ruleCls = (ok: boolean) => (ok ? "font-mono text-[12px]" : "font-mono text-[12px] text-tx-meta");
  const ruleStyle = (ok: boolean) => (ok ? { color: "var(--badge-shipped-text)" } : undefined);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const uname = username.trim().toLowerCase();
    if (!USERNAME_RE.test(uname)) { setError("Username needs 3–20 characters: lowercase letters, numbers, underscore."); return; }
    if (!STUDENT_ID_RE.test(studentId.trim())) { setError("Index number is 10 digits."); return; }
    const phone = normalizePhone("+233" + phoneLocal.trim());
    if (!phone) { setError("Enter a valid Ghana phone number (9 digits after +233)."); return; }
    if (!(rules.length && rules.number && rules.symbol)) { setError("Password needs 8+ characters, 1 number, 1 symbol."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ username: uname, student_id: studentId.trim(), phone, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not create your account."); return; }
      const masked = encodeURIComponent(data.maskedPhone ?? "");
      router.push(`/verify?u=${encodeURIComponent(uname)}&m=${masked}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-tx-strong mt-3.5">Join Ustedev</h1>
      <p className="text-[14.5px] text-tx-body mt-1">Campus only. Takes under a minute.</p>

      <form onSubmit={submit} className="flex flex-col gap-4 mt-6">
        <Field label="Username" htmlFor="su-username" helper="Lowercase, no spaces. This is how people @ you.">
          <div className="flex items-center border border-line-input bg-canvas rounded-btn px-3.5 min-h-[44px] focus-within:border-accent transition-colors duration-state">
            <span className="text-tx-meta select-none mr-1 text-[15px]" aria-hidden="true">c/</span>
            <input
              id="su-username"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
              placeholder="kwame"
              autoComplete="username"
              className="flex-1 min-w-0 bg-transparent border-0 focus:outline-none text-[15px] text-tx-primary placeholder:text-tx-meta"
            />
          </div>
        </Field>

        <Field label="Index number" htmlFor="su-index" helper="Confirms you're a student. Never shown on your profile.">
          <input
            id="su-index"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value.replace(/[^\d]/g, "").slice(0, 10))}
            placeholder="5230110012"
            inputMode="numeric"
            autoComplete="off"
            maxLength={10}
            className={authInputCls}
          />
        </Field>

        <Field label="Phone number" htmlFor="su-phone" helper="For verification and account recovery. Never shown.">
          <div className="flex items-center border border-line-input bg-canvas rounded-btn px-3.5 min-h-[44px] focus-within:border-accent transition-colors duration-state">
            <span className="text-tx-primary text-[15px] select-none mr-2.5 pr-2.5 border-r border-line-input" aria-hidden="true">+233</span>
            <input
              id="su-phone"
              value={phoneLocal}
              onChange={(e) => setPhoneLocal(e.target.value.replace(/[^\d]/g, "").slice(0, 9))}
              placeholder="24 000 0000"
              inputMode="tel"
              autoComplete="tel-national"
              maxLength={9}
              className="flex-1 min-w-0 bg-transparent border-0 focus:outline-none text-[15px] text-tx-primary placeholder:text-tx-meta"
            />
          </div>
        </Field>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="su-password" className={authLabelCls}>Password</label>
            <button type="button" onClick={() => setShowPw((s) => !s)} aria-pressed={showPw} className="text-[13px] text-tx-meta hover:text-tx-primary min-h-[44px] px-1">
              {showPw ? "Hide" : "Show"}
            </button>
          </div>
          <input
            id="su-password"
            type={showPw ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="8+ characters"
            autoComplete="new-password"
            className={authInputCls}
          />
          <div className="flex items-center gap-3.5 mt-2 flex-wrap" aria-live="polite">
            <span className={ruleCls(rules.length)} style={ruleStyle(rules.length)}>{rules.length ? "✓ " : ""}8+ characters</span>
            <span className={ruleCls(rules.number)} style={ruleStyle(rules.number)}>{rules.number ? "✓ " : ""}one number</span>
            <span className={ruleCls(rules.symbol)} style={ruleStyle(rules.symbol)}>{rules.symbol ? "✓ " : ""}one symbol</span>
          </div>
        </div>

        {error && <p className="text-[13px]" style={{ color: "var(--badge-error-text)" }} role="alert">{error}</p>}

        <button type="submit" disabled={busy} className="w-full bg-accent text-on-accent font-semibold text-[15px] px-4 py-3 rounded-btn min-h-[48px] mt-2 disabled:opacity-50 hover:brightness-110 transition duration-state">
          {busy ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="text-[14px] text-tx-body mt-4 text-center">
        Already have an account?{" "}
        <Link href="/login" className="text-accent font-medium hover:brightness-110">Sign in</Link>
      </p>
      <p className={authHelperCls + " mt-4"}>By signing up you agree to the moderation policy. Secrets are anonymous to other users, not to admins.</p>
    </AuthShell>
  );
}
