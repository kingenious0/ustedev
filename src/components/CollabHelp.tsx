"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Ted } from "./Ted";

export function CollabHelpButton({ postId, isLoggedIn }: { postId: string; isLoggedIn: boolean }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function send() {
    if (!isLoggedIn) { router.push("/login"); return; }
    if (state !== "idle") return;
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/collab-request", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ post_id: postId }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) { router.push("/login"); return; }
      if (!res.ok) { setError(data.error || "Could not send that."); setState("idle"); return; }
      setState("sent");
    } catch {
      setError("Could not send that.");
      setState("idle");
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={send}
        disabled={state !== "idle"}
        className="w-full inline-flex items-center justify-center bg-accent text-on-accent font-semibold text-[14px] px-4 py-2.5 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state disabled:opacity-60"
      >
        {state === "sent" ? "Request sent" : state === "sending" ? "Sending..." : "I can help"}
      </button>
      {state === "sent" && (
        <p className="flex items-center gap-2 text-[12.5px] text-tx-meta mt-2">
          <Ted variant="shipped" size={22} /> The author got a notification with your username.
        </p>
      )}
      {error && <p className="text-[12.5px] mt-2" style={{ color: "var(--badge-error-text)" }}>{error}</p>}
    </div>
  );
}
