import type { CapacitorConfig } from "@capacitor/cli";

// The native shell loads the hosted Next.js app, so there is no static export:
// `server.url` points at the live site (override with CAP_SERVER_URL for dev,
// e.g. CAP_SERVER_URL=http://192.168.1.20:3000 npm run cap:sync). Use the
// canonical host (www) — the apex 308-redirects to it, and a cross-host redirect
// can be handed off to the system browser instead of loading in the WebView.
const serverUrl = process.env.CAP_SERVER_URL ?? "https://www.ustedev.tech";

const config: CapacitorConfig = {
  appId: "tech.ustedev.app",
  appName: "UsteDev",
  webDir: "public",
  server: {
    url: serverUrl,
    cleartext: serverUrl.startsWith("http://"),
    androidScheme: "https",
    // Keep both hosts inside the native WebView (defensive against redirects).
    allowNavigation: ["ustedev.tech", "www.ustedev.tech"],
  },
  plugins: {
    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"],
    },
  },
};

export default config;
