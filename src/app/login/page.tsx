"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

const inputCls = "w-full bg-transparent border-0 focus:ring-0 focus:outline-none py-2.5 px-0 text-[13px] leading-[20px] text-text-primary placeholder:text-text-faint";
const wrapCls = "flex items-center border-b border-border-hairline focus-within:border-accent transition-colors duration-state-change ease-state-change";
const labelCls = "block font-label text-label-md tracking-wide text-text-meta mb-1";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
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
    <div className="max-w-[360px] w-full mx-auto pt-2xl">
      <h1 className="font-headline text-headline-lg text-text-primary">Welcome back</h1>
      <p className="font-body text-body-md text-text-body mt-2">sign in with your username.</p>

      <form onSubmit={submit} className="flex flex-col gap-xl mt-xl">
        <div>
          <label className={labelCls} htmlFor="li-username">Username</label>
          <div className={wrapCls}>
            <span className="font-label text-[13px] leading-[20px] text-text-meta select-none pr-[2px]">c/</span>
            <input id="li-username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="kwame" autoComplete="username" className={inputCls} />
          </div>
        </div>
        <div>
          <label className={labelCls} htmlFor="li-password">Password</label>
          <div className={wrapCls}>
            <input id="li-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="your password" autoComplete="current-password" className={inputCls} />
          </div>
        </div>
        {error && <p className="font-label text-label-md text-danger">{error}</p>}
        <button type="submit" disabled={busy} className="bg-accent text-on-accent font-label text-label-md px-lg py-2.5 disabled:bg-surface-container disabled:text-text-faint transition-colors duration-state-change ease-state-change w-fit">
          {busy ? "Signing in..." : "Sign in"}
        </button>
      </form>
      <p className="font-label text-label-md text-text-meta mt-xl">
        New here?{" "}
        <Link href="/signup" className="text-accent hover:text-text-primary transition-colors duration-state-change ease-state-change">Join Ustedev</Link>
      </p>
      <p className="font-label text-label-sm text-text-faint mt-md">No email on Ustedev, so there&apos;s no password reset email. Locked out? Ask an admin.</p>
    </div>
  );
}
