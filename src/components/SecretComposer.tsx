"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AttachmentPicker, uploadAttachments } from "./AttachmentPicker";
import { Icon } from "./icons";
import { Ted } from "./Ted";
import { LogoMarkSmall } from "./Logo";

export function SecretComposer({ isLoggedIn }: { isLoggedIn: boolean }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      const attachment_ids = await uploadAttachments(files, true);
      const res = await fetch("/api/secrets", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ body: body.trim(), attachment_ids }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) { router.push("/login"); return; }
      if (!res.ok) { setError(data.error || "Could not post that secret."); return; }
      setBody("");
      setFiles([]);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not post that secret.");
    } finally {
      setBusy(false);
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="bg-surface border border-line rounded-card p-4">
        <div className="flex gap-3">
          <Ted state="secret" size={40} />
          <div className="flex-1 min-w-0">
            <label htmlFor="secret-anon" className="sr-only">Secret</label>
            <textarea
              id="secret-anon"
              rows={3}
              placeholder="Say it. Nobody will know it was you."
              readOnly
              onFocus={() => router.push("/login")}
              className="w-full bg-transparent border-0 focus:outline-none resize-y text-[15px] text-tx-primary placeholder:text-tx-meta cursor-pointer"
            />
          </div>
        </div>
        <div className="flex items-center justify-between mt-2">
          <span className="text-[12.5px] text-tx-meta">Images only. Location data is removed.</span>
          <Link href="/login" className="bg-accent text-on-accent font-semibold text-[14px] px-4 py-2 rounded-btn min-h-[40px] inline-flex items-center">Post secret</Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="bg-surface border border-line rounded-card p-4">
      <div className="flex gap-3">
        <Ted state="secret" size={40} />
        <div className="flex-1 min-w-0">
          <label htmlFor="secret-body" className="sr-only">Secret</label>
          <textarea
            id="secret-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
            placeholder="Say it. Nobody will know it was you."
            maxLength={4000}
            className="w-full bg-transparent border-0 focus:outline-none resize-y text-[15px] leading-[23px] text-tx-primary placeholder:text-tx-meta"
          />
        </div>
      </div>
      {attachOpen && (
        <div className="mt-3">
          <AttachmentPicker secret onChange={setFiles} />
        </div>
      )}
      {error && (
        <p className="flex items-center gap-2 text-[13px] mt-2" style={{ color: "var(--badge-error-text)" }} role="alert">
          <LogoMarkSmall size={18} /> {error}
        </p>
      )}
      <div className="flex items-center justify-between mt-3 gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setAttachOpen((o) => !o)}
            aria-expanded={attachOpen}
            className="inline-flex items-center gap-1.5 px-3 py-[5px] rounded-btn border border-line-input text-[13.5px] text-tx-body hover:text-tx-primary min-h-[36px] transition-colors duration-state"
          >
            <Icon name="clip" size={15} /> Attach image
          </button>
          <span className="text-[12.5px] text-tx-meta">Images only. Location data is removed.</span>
        </div>
        <button
          type="submit"
          disabled={!body.trim() || busy}
          className="bg-accent text-on-accent font-semibold text-[14px] px-4 py-2 rounded-btn min-h-[40px] disabled:opacity-50 disabled:pointer-events-none hover:brightness-110 transition duration-state"
        >
          {busy ? "Posting..." : "Post secret"}
        </button>
      </div>
    </form>
  );
}
