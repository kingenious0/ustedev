"use client";

import { useRef, useState } from "react";
import { ATTACHMENT_CONFIG, formatBytes } from "@/lib/attachment-config";
import { Icon } from "./icons";
import { LogoMarkSmall } from "./Logo";
import { Spinner } from "./ui";

interface Selected { file: File; preview?: string; uid: string; uploadId: string | null }

/** Uploads with real progress (XHR) so composers can show a bar instead of a frozen screen. */
export function uploadAttachments(files: File[], secret: boolean, onProgress?: (pct: number) => void): Promise<string[]> {
  if (files.length === 0) return Promise.resolve([]);
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("secret", secret ? "1" : "0");
    for (const f of files) form.append("files", f);
    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || "{}") as { attachments?: { id: string }[]; error?: string };
        if (xhr.status >= 200 && xhr.status < 300) {
          onProgress?.(100);
          resolve((data.attachments ?? []).map((a) => a.id));
        } else {
          reject(new Error(data.error || "Could not upload attachments."));
        }
      } catch {
        reject(new Error("Could not upload attachments."));
      }
    };
    xhr.onerror = () => reject(new Error("Upload failed. Check your connection."));
    xhr.onabort = () => reject(new Error("Upload cancelled."));
    xhr.open("POST", "/api/attachments");
    xhr.send(form);
  });
}

/** Slim upload progress bar + spinner shown inside composers while files upload. */
export function UploadProgress({ pct }: { pct: number }) {
  return (
    <div role="status" aria-label={`Uploading files, ${pct}%`} className="flex items-center gap-2.5">
      <Spinner size={16} className="text-accent" />
      <span className="font-mono text-[12px] text-tx-meta shrink-0">Uploading… {pct}%</span>
      <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: "var(--segment-active)" }}>
        <div className="h-full bg-accent rounded-full transition-[width] duration-200" style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
      </div>
    </div>
  );
}

export function AttachmentPicker({
  secret = false,
  onChange,
  onAttachmentIds,
}: {
  secret?: boolean;
  onChange: (files: File[]) => void;
  /** Aligned with the selected files: attachment id once uploaded, null while pending, "" if the background upload failed (retried on submit). */
  onAttachmentIds?: (ids: (string | null)[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<Selected[]>([]);
  const selectedRef = useRef<Selected[]>(selected);
  const [error, setError] = useState("");

  function sync(next: Selected[]) {
    selectedRef.current = next;
    setSelected(next);
    onChange(next.map((s) => s.file));
    onAttachmentIds?.(next.map((s) => s.uploadId));
  }

  function patchUpload(uid: string, uploadId: string) {
    sync(selectedRef.current.map((s) => (s.uid === uid ? { ...s, uploadId } : s)));
  }

  function pick(files: FileList | null) {
    if (!files) return;
    setError("");
    const incoming = [...selectedRef.current];
    const fresh: Selected[] = [];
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
      if (secret && !isImage) { setError("Anonymous posts accept images only."); continue; }
      const entry: Selected = {
        file,
        preview: isImage ? URL.createObjectURL(file) : undefined,
        uid: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
        uploadId: null,
      };
      incoming.push(entry);
      fresh.push(entry);
    }
    sync(incoming);
    // Upload in the background right away (all files in parallel), so the
    // Post click itself has nothing left to upload and submits instantly.
    for (const entry of fresh) {
      uploadAttachments([entry.file], secret)
        .then(([id]) => patchUpload(entry.uid, id ?? ""))
        .catch(() => patchUpload(entry.uid, ""));
    }
  }

  function remove(idx: number) {
    const gone = selectedRef.current[idx];
    if (gone?.preview) URL.revokeObjectURL(gone.preview);
    sync(selectedRef.current.filter((_, i) => i !== idx));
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
