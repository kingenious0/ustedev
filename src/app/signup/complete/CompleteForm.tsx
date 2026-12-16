"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Field, VerifiedBadge } from "@/components/ui";
import { authInputCls, authHelperCls } from "@/components/AuthShell";
import { USERNAME_RE, STUDENT_ID_RE, isUstedStudentIdFormat } from "@/lib/validation";

export function CompleteSignupForm({ suggestedUsername }: { suggestedUsername: string }) {
  const router = useRouter();
  const [username, setUsername] = useState(suggestedUsername);
  const [studentId, setStudentId] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const uname = username.trim().toLowerCase();
    if (!USERNAME_RE.test(uname)) { setError("Username needs 3–20 characters: lowercase letters, numbers, underscore."); return; }
    if (!STUDENT_ID_RE.test(studentId.trim())) { setError("Index number must be 1–15 digits."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/oauth/complete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ username: uname, student_id: studentId.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not finish your account."); return; }
      router.push("/");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 mt-6">
      <Field label="Username" htmlFor="oc-username" helper="Lowercase, no spaces. This is how people @ you.">
        <div className="flex items-center border border-line-input bg-canvas rounded-btn px-3.5 min-h-[44px] focus-within:border-accent transition-colors duration-state">
          <span className="text-tx-meta select-none mr-1 text-[15px]" aria-hidden="true">c/</span>
          <input
            id="oc-username"
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
            placeholder="kwame"
            autoComplete="username"
            className="flex-1 min-w-0 bg-transparent border-0 focus:outline-none text-[15px] text-tx-primary placeholder:text-tx-meta"
          />
        </div>
      </Field>

      <Field label="Index number" htmlFor="oc-index" helper="Confirms you're a student. Never shown on your profile.">
        <input
          id="oc-index"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value.replace(/[^\d]/g, "").slice(0, 15))}
          placeholder="5230110012"
          inputMode="numeric"
          autoComplete="off"
          maxLength={15}
          className={authInputCls}
        />
        {isUstedStudentIdFormat(studentId) && (
          <p className="mt-1.5 flex items-center" aria-live="polite">
            <VerifiedBadge />
          </p>
        )}
      </Field>

      {error && <p className="text-[13px]" style={{ color: "var(--badge-error-text)" }} role="alert">{error}</p>}

      <button type="submit" disabled={busy} className="w-full bg-accent text-on-accent font-semibold text-[15px] px-4 py-3 rounded-btn min-h-[48px] mt-2 disabled:opacity-50 hover:brightness-110 transition duration-state">
        {busy ? "Creating account..." : "Finish account"}
      </button>
      <p className={authHelperCls + " mt-1"}>Almost there — pick your UsteDev username and index number to finish.</p>
    </form>
  );
}
