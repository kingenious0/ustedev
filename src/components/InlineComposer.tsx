"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function InlineComposer({ isLoggedIn }: { isLoggedIn: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!isLoggedIn) { router.push("/login"); return; }
    const q = value.trim() ? `?title=${encodeURIComponent(value.trim())}` : "";
    router.push(`/submit${q}`);
  }

  return (
    <form onSubmit={submit} className="flex items-center gap-md border-b border-border-hairline pb-sm">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={isLoggedIn ? "Share a project or start a discussion..." : "Sign in to post..."}
        onFocus={() => { if (!isLoggedIn) router.push("/login"); }}
        className="flex-1 bg-transparent border-0 focus:ring-0 focus:outline-none py-2 px-0 text-[13px] leading-[20px] text-text-primary placeholder:text-text-faint"
      />
      <button type="submit" className="font-label text-label-md text-accent hover:text-text-primary transition-colors duration-state-change ease-state-change shrink-0">Post</button>
    </form>
  );
}
