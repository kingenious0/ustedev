"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthShell, GithubAuthButton, authInputCls, authHelperCls } from "@/components/AuthShell";

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [identifier, setIdentifier] = useState(searchParams.get("id") ?? "");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState(searchParams.get("error") === "oauth" ? "GitHub sign-in didn't go through. Try again, or sign in below." : "");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Those details don't match."); return; }
      router.push("/");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-tx-strong mt-3.5">Welcome back</h1>
      <p className="text-[14.5px] text-tx-body mt-1">Sign in to your campus account.</p>

      <div className="mt-6 flex flex-col gap-4">
        <GithubAuthButton />
        <p className="text-[11.5px] leading-[16px] text-tx-meta -mt-1.5">New here? GitHub creates your account. Already have one? Sign in below (you can link GitHub later in Settings).</p>
        <div className="flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-line" />
          <span className="font-mono text-[11px] text-tx-meta">OR WITH EMAIL</span>
          <span className="h-px flex-1 bg-line" />
        </div>
      </div>

      <form onSubmit={submit} className="flex flex-col gap-4 mt-4">
        <div>
          <label htmlFor="li-id" className="block text-[13px] font-medium text-tx-primary mb-1.5">Username or index number</label>
          <input
            id="li-id"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="kwame"
            autoComplete="username"
            className={authInputCls}
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="li-password" className="block text-[13px] font-medium text-tx-primary">Password</label>
            <button type="button" onClick={() => setShowPw((s) => !s)} aria-pressed={showPw} className="text-[13px] text-tx-meta hover:text-tx-primary min-h-[44px] px-1">{showPw ? "Hide" : "Show"}</button>
          </div>
          <input
            id="li-password"
            type={showPw ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="your password"
            autoComplete="current-password"
            className={authInputCls + " mt-1.5"}
          />
        </div>
        {error && <p className="text-[13px]" style={{ color: "var(--badge-error-text)" }} role="alert">{error}</p>}
        <button type="submit" disabled={busy} className="w-full bg-accent text-on-accent font-semibold text-[15px] px-4 py-3 rounded-btn min-h-[48px] mt-2 disabled:opacity-50 hover:brightness-110 transition duration-state">
          {busy ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="text-[14px] text-tx-body mt-4 text-center">
        No account?{" "}
        <Link href="/signup" className="text-accent font-medium hover:brightness-110">Join UsteDev</Link>
      </p>
      <p className={authHelperCls + " mt-4 text-center"}>Locked out? Ask an admin to reset your password.</p>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthShell><p className="text-tx-meta text-[14px] mt-6">Loading...</p></AuthShell>}>
      <LoginInner />
    </Suspense>
  );
}
