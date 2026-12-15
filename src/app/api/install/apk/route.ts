import { NextResponse } from "next/server";
import { APK_URL } from "@/lib/install-prompt";

export const dynamic = "force-dynamic";

/**
 * Server-side availability/size probe for the Android APK fallback.
 * The canonical APK lives on a GitHub Release asset host that sends no
 * CORS headers, so browsers cannot HEAD it directly (the fetch is blocked
 * before headers can be read). This route performs the HEAD against
 * APK_URL server-side and reports { available, sizeBytes } as JSON.
 */
export async function GET() {
  try {
    const res = await fetch(APK_URL, { method: "HEAD", redirect: "follow", cache: "no-store" });
    if (!res.ok) {
      return NextResponse.json({ available: false, sizeBytes: null }, { headers: { "cache-control": "no-store" } });
    }
    const len = Number(res.headers.get("content-length"));
    return NextResponse.json(
      { available: true, sizeBytes: Number.isFinite(len) && len > 0 ? len : null },
      { headers: { "cache-control": "no-store" } },
    );
  } catch {
    return NextResponse.json({ available: false, sizeBytes: null }, { headers: { "cache-control": "no-store" } });
  }
}
