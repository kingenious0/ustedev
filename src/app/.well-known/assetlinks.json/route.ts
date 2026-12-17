import { NextResponse } from "next/server";

// Android App Links verification: lets the native app claim
// https://www.ustedev.tech links (the manifest intent-filter is
// autoVerify). The fingerprint is the release signing cert's SHA-256.
const STATEMENT = [
  {
    relation: ["delegate_permission/common.handle_all_urls"],
    target: {
      namespace: "android_app",
      package_name: "tech.ustedev.app",
      sha256_cert_fingerprints: [
        "A2:5D:FC:AB:38:66:18:15:C2:4E:31:72:9B:BE:F4:37:ED:01:22:27:E3:2A:A4:D8:B1:E4:D1:11:32:DD:D9:9A",
      ],
    },
  },
];

export function GET() {
  return NextResponse.json(STATEMENT, {
    headers: { "cache-control": "public, max-age=3600" },
  });
}
