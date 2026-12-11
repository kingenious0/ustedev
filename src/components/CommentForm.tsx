"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  targetId: string;
  targetType: "post" | "secret";
  isSecret?: boolean;
  isLoggedIn: boolean;
}

export function CommentForm({ targetId, targetType, isSecret = false, isLoggedIn }: Props) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ target_id: targetId, target_type: targetType, body: body.trim(), parent_id: "" }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) { router.push("/login"); return; }
      if (!res.ok) { setError(data.error || "Could not post that."); return; }
      setBody("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (!isLoggedIn) {
    return (
      <form onSubmit={(e) => { e.preventDefault(); router.push("/login"); }} className="flex items-center gap-md border-t border-border-hairline pt-md">
        <input placeholder={isSecret ? "Reply anonymously..." : "Add a comment..."} readOnly className="flex-1 bg-transparent border-0 border-b border-border-hairline py-2 px-0 text-[13px] text-text-primary placeholder:text-text-faint focus:outline-none cursor-pointer" onFocus={() => router.push("/login")} />
        <button type="submit" className="font-label text-label-md text-accent">Reply</button>
      </form>
    );
  }

  return (
    <form onSubmit={submit} className="border-t border-border-hairline pt-md">
      <div className="flex items-center gap-md">
        <input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={isSecret ? "Reply anonymously..." : "Add a comment..."}
          className="flex-1 bg-transparent border-0 border-b border-border-hairline focus:border-accent focus:ring-0 focus:outline-none py-2 px-0 text-[13px] leading-[20px] text-text-primary placeholder:text-text-faint transition-colors duration-state-change ease-state-change"
        />
        <button type="submit" disabled={!body.trim() || busy} className="font-label text-label-md text-accent disabled:text-text-faint disabled:cursor-not-allowed shrink-0">
          {isSecret ? "Reply anonymously" : "Reply"}
        </button>
      </div>
      {isSecret && <p className="font-label text-label-sm text-text-faint mt-sm">Replies are anonymous. Admins still see them.</p>}
      {error && <p className="font-label text-label-md text-danger mt-sm">{error}</p>}
    </form>
  );
}
