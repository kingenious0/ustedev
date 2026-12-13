"use client";

import { useRef, useState } from "react";
import { ATTACHMENT_CONFIG, formatBytes } from "@/lib/attachment-config";
import { Icon } from "./icons";
import { LogoMarkSmall } from "./Logo";

interface Selected { file: File; preview?: string }

export async function uploadAttachments(files: File[], secret: boolean): Promise<string[]> {
  if (files.length === 0) return [];
  const form = new FormData();
  form.append("secret", secret ? "1" : "0");
  for (const f of files) form.append("files", f);
  const res = await fetch("/api/attachments", { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Could not upload attachments.");
  return (data.attachments as { id: string }[]).map((a) => a.id);
}

export function AttachmentPicker({
  secret = false,
  onChange,
}: {
  secret?: boolean;
  onChange: (files: File[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<Selected[]>([]);
  const [error, setError] = useState("");

  function pick(files: FileList | null) {
    if (!files) return;
    setError("");
    const incoming = [...selected];
    for (const file of files) {
      if (incoming.length >= ATTACHMENT_CONFIG.maxFilesPerPost) {
        setError(`Up to ${ATTACHMENT_CONFIG.maxFilesPerPost} attachments.`);
        break;
      }
      if (file.size > ATTACHMENT_CONFIG.maxBytesPerFile) {
        setError(`"${file.name}" is over 10 MB.`);
        continue;
      }
      const isImage = [...ATTACHMENT_CONFIG.imageMimeTypes].includes(file.type as never);
      if (secret && !isImage) { setError("Secrets accept images only."); continue; }
      incoming.push({ file, preview: isImage ? URL.createObjectURL(file) : undefined });
    }
    setSelected(incoming);
    onChange(incoming.map((s) => s.file));
  }

  function remove(idx: number) {
    const next = selected.filter((_, i) => i !== idx);
    if (selected[idx]?.preview) URL.revokeObjectURL(selected[idx].preview!);
    setSelected(next);
    onChange(next.map((s) => s.file));
  }

  return (
    <div>
      <div
        className="rounded-[10px] border border-dashed border-line-emphasis bg-inset px-4 py-5 text-center"
        role="button"
        tabIndex={0}
        aria-label={secret ? "Attach an image" : "Attach images or files"}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inputRef.current?.click(); } }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files); }}
      >
        <p className="text-[14px] text-tx-body">
          Drop {secret ? "an image" : "images or files"} here, or{" "}
          <span className="text-accent font-medium">browse</span>
        </p>
        <p className="text-[12.5px] text-tx-meta mt-1 font-mono text-[12px]">
          {secret ? "PNG, JPG, WEBP · LOCATION DATA IS REMOVED" : "PNG, JPG, PDF, ZIP · UP TO 5 FILES, 10 MB EACH"}
        </p>
      </div>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={secret ? ".png,.jpg,.jpeg,.webp" : ".png,.jpg,.jpeg,.webp,.pdf,.zip"}
        className="sr-only"
        aria-label={secret ? "Attach image" : "Attach files"}
        onChange={(e) => { pick(e.target.files); e.target.value = ""; }}
      />
      {error && (
        <p className="flex items-center gap-2 text-[12.5px] mt-2" style={{ color: "var(--badge-error-text)" }} role="alert">
          <LogoMarkSmall size={18} /> {error}
        </p>
      )}
      {selected.length > 0 && (
        <div className="flex flex-col gap-2 mt-2.5">
          {selected.map((s, i) => (
            <div key={`${s.file.name}-${i}`} className="bg-surface border border-line rounded-card px-3 py-2 flex items-center gap-2.5">
              {s.preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.preview} alt="" className="w-9 h-9 rounded-btn object-cover border border-line-input shrink-0" />
              ) : (
                <span className="text-tx-meta shrink-0"><Icon name="clip" size={16} /></span>
              )}
              <span className="flex-1 min-w-0 text-tx-primary text-[14px] truncate">
                {s.file.name}{" "}
                <span className="font-mono text-[12px] text-tx-meta">{formatBytes(s.file.size)}</span>
              </span>
              <button type="button" onClick={() => remove(i)} aria-label={`Remove ${s.file.name}`} className="text-tx-meta hover:text-tx-primary transition-colors duration-state min-h-[44px] min-w-[44px] inline-flex items-center justify-center">
                <Icon name="x" size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
