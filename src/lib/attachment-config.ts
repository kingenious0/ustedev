/** Single source of truth for attachment limits. Edit here to change them everywhere. */
export const ATTACHMENT_CONFIG = {
  maxFilesPerPost: 5,
  maxBytesPerFile: 10 * 1024 * 1024,
  imageMimeTypes: ["image/png", "image/jpeg", "image/webp"],
  fileMimeTypes: ["application/pdf", "application/zip", "application/x-zip-compressed"],
  imageExtensions: ["png", "jpg", "jpeg", "webp"],
  fileExtensions: ["pdf", "zip"],
} as const;

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
