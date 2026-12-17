"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { COMMUNITY_PALETTE } from "@/lib/communities";
import { Field, inputCls, textareaCls } from "./ui";

/** Community admin editor: rename, description, colour. Renders only for users who can moderate the community. */
export function CommunitySettings({
  communityId,
  initialName,
  initialDescription,
  initialColor,
}: {
  communityId: string;
  initialName: string;
  initialDescription: string;
  initialColor: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [color, setColor] = useState(initialColor);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !name.trim()) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/communities/${communityId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: name.trim(), description: description.trim(), color }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not save."); return; }
      setOpen(false);
      router.refresh();
    } catch {
      setError("Could not save. Check your connection.");
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center px-3 py-[5px] rounded-btn border border-line-input text-tx-body hover:text-tx-primary text-[13.5px] min-h-[36px] transition-colors duration-state"
      >
        Edit community
      </button>
    );
  }

  return (
    <form onSubmit={save} className="w-full max-w-[420px] bg-raised border border-line rounded-card p-4 flex flex-col gap-3.5">
      <Field label="Community name" htmlFor="cs-name">
        <input id="cs-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={128} className={inputCls} />
      </Field>
      <Field label="Description" htmlFor="cs-desc">
        <textarea id="cs-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={500} className={`${textareaCls} min-h-[76px]`} />
      </Field>
      <div>
        <span className="block text-[13px] font-medium text-tx-primary mb-1.5">Colour</span>
        <div className="flex items-center gap-2 flex-wrap" role="radiogroup" aria-label="Community colour">
          {COMMUNITY_PALETTE.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={color === c}
              aria-label={`Colour ${c}`}
              onClick={() => setColor(c)}
              className="w-8 h-8 rounded-full border-2 transition-transform duration-state hover:scale-110"
              style={{ background: c, borderColor: color === c ? "var(--text-strong)" : "transparent" }}
            />
          ))}
        </div>
      </div>
      {error && <p className="text-[13px]" style={{ color: "var(--badge-error-text)" }} role="alert">{error}</p>}
      <div className="flex items-center gap-2">
        <button type="submit" disabled={busy || !name.trim()} className="inline-flex items-center justify-center bg-accent text-on-accent font-semibold text-[14px] px-4 py-2 rounded-btn min-h-[40px] disabled:opacity-50 hover:brightness-110 transition duration-state">
          {busy ? "Saving…" : "Save changes"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="text-[13.5px] text-tx-meta hover:text-tx-primary min-h-[40px] px-2 transition-colors duration-state">
          Cancel
        </button>
      </div>
    </form>
  );
}
