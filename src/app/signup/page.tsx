"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { USERNAME_RE, STUDENT_ID_RE, passwordRules } from "@/lib/validation";

const inputCls = "w-full bg-transparent border-0 focus:ring-0 focus:outline-none py-2.5 px-0 text-[13px] leading-[20px] text-text-primary placeholder:text-text-faint";
const wrapCls = "flex items-center border-b border-border-hairline focus-within:border-accent transition-colors duration-state-change ease-state-change";
const labelCls = "block font-label text-label-md tracking-wide text-text-meta mb-1";

export default function SignupPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const rules = passwordRules(password);

  const ruleLine = (ok: boolean, text: string) => (
    <span className={`font-label text-label-sm ${ok ? "text-accent" : "text-text-faint"}`}>{ok ? "✓ " : "· "}{text}</span>
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!USERNAME_RE.test(username.trim())) { setError("Username needs 3–20 characters: letters, numbers, underscore."); return; }
    if (!STUDENT_ID_RE.test(studentId.trim())) { setError("Student ID is 10 digits."); return; }
    if (!(rules.length && rules.number && rules.symbol)) { setError("Password needs 8+ characters, 1 number, 1 symbol."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ username: username.trim(), student_id: studentId.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not create your account."); return; }
      router.push("/");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-[360px] w-full mx-auto pt-2xl">
      <h1 className="font-headline text-headline-lg text-text-primary">Join Ustedev</h1>
      <p className="font-body text-body-md text-text-body mt-2">campus-only. student ID required, no email.</p>

      <form onSubmit={submit} className="flex flex-col gap-xl mt-xl">
        <div>
          <label className={labelCls} htmlFor="su-username">Username</label>
          <div className={wrapCls}>
            <span className="font-label text-[13px] leading-[20px] text-text-meta select-none pr-[2px]">c/</span>
            <input id="su-username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="kwame" autoComplete="username" className={inputCls} />
          </div>
        </div>
        <div>
          <label className={labelCls} htmlFor="su-student">Student ID</label>
          <div className={wrapCls}>
            <input id="su-student" value={studentId} onChange={(e) => setStudentId(e.target.value.replace(/[^\d]/g, "").slice(0, 10))} placeholder="1234567890" inputMode="numeric" autoComplete="off" maxLength={10} className={inputCls} />
          </div>
          <p className="font-label text-label-sm text-text-faint mt-sm">10 digits. Format checked only — never shown publicly.</p>
        </div>
        <div>
          <label className={labelCls} htmlFor="su-password">Password</label>
          <div className={wrapCls}>
            <input id="su-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="8+ characters" autoComplete="new-password" className={inputCls} />
          </div>
          <div className="flex items-center gap-md mt-sm flex-wrap">
            {ruleLine(rules.length, "8+ characters")}
            {ruleLine(rules.number, "1 number")}
            {ruleLine(rules.symbol, "1 symbol")}
          </div>
        </div>
        {error && <p className="font-label text-label-md text-danger">{error}</p>}
        <button type="submit" disabled={busy} className="bg-accent text-on-accent font-label text-label-md px-lg py-2.5 disabled:bg-surface-container disabled:text-text-faint transition-colors duration-state-change ease-state-change w-fit">
          {busy ? "Creating..." : "Create account"}
        </button>
      </form>
      <p className="font-label text-label-md text-text-meta mt-xl">
        Already have an account?{" "}
        <Link href="/login" className="text-accent hover:text-text-primary transition-colors duration-state-change ease-state-change">Sign in</Link>
      </p>
    </div>
  );
}
