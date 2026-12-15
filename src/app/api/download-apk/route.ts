import { NextResponse } from "next/server";
import { APK_URL } from "@/lib/install-prompt";

export const dynamic = "force-dynamic";

/**
 * Streams the UsteDev APK from the GitHub Release asset, same-origin.
 * Browsers cannot fetch the release asset directly (its host sends no
 * CORS headers), so the in-app download progress flow goes through here.
 * The response carries Content-Length so the client can show progress.
 */
export async function GET() {
  try {
    const upstream = await fetch(APK_URL, { redirect: "follow", cache: "no-store" });
    if (!upstream.ok || !upstream.body) {
      return NextResponse.json({ error: "APK not available." }, { status: 502 });
    }
    const headers = new Headers();
    const len = upstream.headers.get("content-length");
    if (len) headers.set("Content-Length", len);
    headers.set("Content-Type", "application/vnd.android.package-archive");
    headers.set("Content-Disposition", 'attachment; filename="ustedev.apk"');
    headers.set("Cache-Control", "no-store");
    headers.set("X-Content-Type-Options", "nosniff");
    return new Response(upstream.body, { status: 200, headers });
  } catch {
    return NextResponse.json({ error: "APK not available." }, { status: 502 });
  }
}

export async function HEAD() {
  try {
    const upstream = await fetch(APK_URL, { method: "HEAD", redirect: "follow", cache: "no-store" });
    if (!upstream.ok) {
      return NextResponse.json({ error: "APK not available." }, { status: 502 });
    }
    const headers = new Headers();
    const len = upstream.headers.get("content-length");
    if (len) headers.set("Content-Length", len);
    headers.set("Content-Type", "application/vnd.android.package-archive");
    headers.set("Content-Disposition", 'attachment; filename="ustedev.apk"');
    headers.set("Cache-Control", "no-store");
    return new Response(null, { status: 200, headers });
  } catch {
    return NextResponse.json({ error: "APK not available." }, { status: 502 });
  }
}
