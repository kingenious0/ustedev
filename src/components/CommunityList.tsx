"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { avatarColor } from "./Avatar";
import { JoinButton } from "./ToggleButtons";
import { EmptyState } from "./ui";

export interface CommunityView { id: string; slug: string; name: string; description: string; member_count: number; color?: string }

export function CommunityCard({ c, joined, isLoggedIn }: { c: CommunityView; joined: boolean; isLoggedIn: boolean }) {
  return (
    <div className="bg-surface border border-line rounded-card p-4 flex flex-col gap-3 hover:bg-row-hover transition-colors duration-state">
      <div className="flex items-center gap-3">
        <Link
          href={`/c/${c.slug}`}
          aria-hidden="true"
          tabIndex={-1}
          className="w-10 h-10 rounded-[10px] grid place-items-center font-semibold text-[16px] text-[#0e0e10] shrink-0"
          style={{ background: c.color || avatarColor("c/" + c.slug) }}
        >
          {(c.slug[0] || "C").toUpperCase()}
        </Link>
        <div className="flex-1 min-w-0">
          <Link href={`/c/${c.slug}`} className="block font-semibold text-tx-strong text-[15px] hover:text-accent transition-colors duration-state truncate">c/{c.slug}</Link>
          <div className="text-[13px] text-tx-meta">{c.member_count} members</div>
        </div>
        {isLoggedIn ? (
          <JoinButton communityId={c.id} initialJoined={joined} />
        ) : (
          <Link href="/login" className="inline-flex items-center justify-center px-3 py-[5px] rounded-btn border border-line-input text-[13.5px] text-tx-body hover:text-tx-primary min-h-[36px]">Join</Link>
        )}
      </div>
      <p className="text-[14.5px] leading-[22px] text-tx-body">
        <span className="font-medium text-tx-primary">{c.name}</span>
        {c.description ? <span> — {c.description}</span> : null}
      </p>
    </div>
  );
}

export function CommunityList({ communities, joinedIds, isLoggedIn }: { communities: CommunityView[]; joinedIds: string[]; isLoggedIn: boolean }) {
  const [q, setQ] = useState("");
  const joined = useMemo(() => new Set(joinedIds), [joinedIds]);
  const filtered = communities.filter((c) => {
    const needle = q.trim().toLowerCase();
    return !needle || c.slug.includes(needle) || c.name.toLowerCase().includes(needle) || c.description.toLowerCase().includes(needle);
  });
  return (
    <div>
      <label htmlFor="community-search" className="sr-only">Search communities</label>
      <input
        id="community-search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search communities"
        className="w-full min-h-[40px] box-border border border-line-input bg-canvas rounded-btn px-3.5 text-[14.5px] text-tx-primary placeholder:text-tx-meta focus:border-accent focus:outline-none transition-colors duration-state mb-4"
      />
      {filtered.length === 0 ? (
        <EmptyState title="No communities match that search." body="Try another word, or create the community yourself." />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {filtered.map((c) => (
            <CommunityCard key={c.id} c={c} joined={joined.has(c.id)} isLoggedIn={isLoggedIn} />
          ))}
        </div>
      )}
    </div>
  );
}

export function CreateCommunityForm({ onCreated }: { onCreated?: () => void }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/communities", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: name.trim(), slug: slug.trim().toLowerCase(), description: description.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) { router.push("/login"); return; }
      if (!res.ok) { setError(data.error || "Could not create that community."); return; }
      router.push(`/c/${data.slug}`);
      router.refresh();
      onCreated?.();
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center bg-accent text-on-accent font-semibold text-[14px] px-4 py-2 rounded-btn min-h-[40px] hover:brightness-110 transition duration-state">
        Create community
      </button>
    );
  }

  const inputCls = "w-full min-h-[44px] box-border border border-line-input bg-canvas rounded-btn px-3.5 text-[15px] text-tx-primary placeholder:text-tx-meta focus:border-accent focus:outline-none";
  const labelCls = "block text-[13px] font-medium text-tx-primary mb-1.5";
  return (
    <form onSubmit={submit} className="bg-surface border border-line rounded-card p-4 flex flex-col gap-4">
      <div>
        <label htmlFor="nc-name" className={labelCls}>Name</label>
        <input id="nc-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Web Development" maxLength={128} className={inputCls} required />
      </div>
      <div>
        <label htmlFor="nc-slug" className={labelCls}>Slug</label>
        <div className="flex items-center border border-line-input bg-canvas rounded-btn px-3.5 min-h-[44px] focus-within:border-accent transition-colors duration-state">
          <span className="font-mono text-[13px] text-tx-meta select-none pr-1">c/</span>
          <input id="nc-slug" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} placeholder="webdev" maxLength={64} className="flex-1 min-w-0 bg-transparent border-0 focus:outline-none text-[15px] text-tx-primary placeholder:text-tx-meta" required />
        </div>
        <p className="text-[12.5px] text-tx-meta mt-1.5">Lowercase letters, numbers and hyphens.</p>
      </div>
      <div>
        <label htmlFor="nc-desc" className={labelCls}>Description</label>
        <input id="nc-desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What happens in this community?" maxLength={500} className={inputCls} />
      </div>
      {error && <p className="text-[13px]" style={{ color: "var(--badge-error-text)" }}>{error}</p>}
      <div className="flex items-center gap-3">
        <button type="submit" disabled={busy} className="bg-accent text-on-accent font-semibold text-[14px] px-4 py-2 rounded-btn min-h-[40px] disabled:opacity-50 hover:brightness-110 transition duration-state">
          {busy ? "Creating..." : "Create community"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="text-[13.5px] text-tx-meta hover:text-tx-primary min-h-[44px] px-2">Cancel</button>
      </div>
    </form>
  );
}
