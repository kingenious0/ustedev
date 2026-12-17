"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Ted } from "@/components/Ted";
import { Spinner } from "@/components/ui";

/**
 * OAuth landing page. Appwrite redirects here after provider sign-in with
 * the session credentials in the URL (query and/or fragment — fragments
 * never reach the server, so this must run client-side). We forward them
 * to /api/auth/oauth/session, which exchanges/validates server-side and
 * sets the httpOnly cookie + tells us where to land.
 */
export default function OAuthCallbackPage() {
  const router = useRouter();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const fromHash = window.location.hash.startsWith("#") ? window.location.hash.slice(1) : "";
    const hashQuery = hashFromSlash(fromHash);
    const params = new URLSearchParams(`${window.location.search.slice(1)}${hashQuery ? `&${hashQuery}` : ""}`);
    const payload = {
      userId: params.get("userId") ?? undefined,
      secret: params.get("secret") ?? undefined,
      sessionId: params.get("sessionId") ?? undefined,
    };

    fetch("/api/auth/oauth/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as { redirectTo?: string };
        if (!res.ok) throw new Error("oauth exchange failed");
        // Hard navigation: a soft router.replace can reuse the signed-out
        // layout rendered before the session cookie was set. A full load
        // renders the signed-in header correctly. (No router.refresh() —
        // it can remount this page and re-POST the single-use token.)
        window.location.replace(data.redirectTo || "/");
      })
      .catch(() => {
        router.replace("/login?error=oauth");
      });
  }, [router]);

  return (
    <div className="min-h-[60dvh] grid place-items-center px-6" role="status" aria-label="Signing you in">
      <div className="flex flex-col items-center gap-3">
        <Ted state="loading" size={72} />
        <p className="inline-flex items-center gap-2 text-tx-meta">
          <Spinner size={16} className="text-accent" />
          <span className="font-mono text-[12px]">Signing you in…</span>
        </p>
      </div>
    </div>
  );
}

function hashFromSlash(hash: string): string {
  const q = hash.indexOf("?");
  return q >= 0 ? hash.slice(q + 1) : hash;
}
