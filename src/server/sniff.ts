/** Detect real file type from magic bytes (never trust extension/MIME header). */
export function sniffMime(buf: Uint8Array): string | null {
  if (buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png";
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.length >= 12 && String.fromCharCode(buf[0], buf[1], buf[2], buf[3]) === "RIFF" && String.fromCharCode(buf[8], buf[9], buf[10], buf[11]) === "WEBP") return "image/webp";
  if (buf.length >= 4 && String.fromCharCode(buf[0], buf[1], buf[2], buf[3]) === "%PDF") return "application/pdf";
  if (buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b && (buf[2] === 0x03 || buf[2] === 0x05 || buf[2] === 0x07)) return "application/zip";
  return null;
}
