import type { Attachments } from "@/server/generated/appwrite/types";
import { formatBytes } from "@/lib/attachment-config";
import { Icon } from "./icons";

export function fileUrl(a: Attachments): string {
  return `/api/files/${a.file_id}`;
}

export function AttachmentList({ attachments }: { attachments: Attachments[] }) {
  if (attachments.length === 0) return null;
  const images = attachments.filter((a) => a.kind === "image");
  const files = attachments.filter((a) => a.kind !== "image");
  return (
    <div className="mt-6">
      {images.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {images.map((a) => (
            <figure key={a.$id} className="flex-1 min-w-[220px] max-w-[420px]">
              {/* Reserved aspect ratio: no layout shift while loading */}
              <div className="aspect-[16/10] w-full overflow-hidden rounded-[10px] border border-line-input bg-raised">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={fileUrl(a)} alt={a.name} loading="lazy" decoding="async" className="w-full h-full object-cover" />
              </div>
              <figcaption className="text-[12.5px] text-tx-meta mt-1.5 truncate">{a.name}</figcaption>
            </figure>
          ))}
        </div>
      )}
      {files.length > 0 && (
        <div className={`flex flex-col gap-3 ${images.length ? "mt-3" : ""}`}>
          {files.map((a) => (
            <div key={a.$id} className="bg-surface border border-line rounded-card px-3.5 py-2.5 flex items-center gap-3">
              <span className="text-tx-body shrink-0"><Icon name="clip" size={16} /></span>
              <span className="flex-1 min-w-0">
                <span className="block text-tx-primary text-[14px] font-medium truncate">{a.name}</span>
                <span className="block font-mono text-[12px] text-tx-meta">{(a.mime || "").split("/").pop()?.toUpperCase()} · {formatBytes(a.size ?? 0)}</span>
              </span>
              <a href={fileUrl(a)} download={a.name} className="text-[13px] text-tx-body hover:text-accent transition-colors duration-state shrink-0 min-h-[44px] inline-flex items-center px-2">
                Download
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AttachmentThumb({ attachments }: { attachments: Attachments[] }) {
  const first = attachments.find((a) => a.kind === "image");
  if (!first) return null;
  return (
    <div className="hidden sm:block w-[132px] h-[88px] shrink-0 rounded-btn border border-line-input overflow-hidden bg-raised" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={fileUrl(first)} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
    </div>
  );
}
