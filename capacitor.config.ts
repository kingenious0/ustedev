import type { CapacitorConfig } from "@capacitor/cli";

// The native shell loads the hosted Next.js app, so there is no static export:
// `server.url` points at the live site (override with CAP_SERVER_URL for dev,
// e.g. CAP_SERVER_URL=http://192.168.1.20:3000 npm run cap:sync).
const serverUrl = process.env.CAP_SERVER_URL ?? "https://ustedev.tech";

const config: CapacitorConfig = {
  appId: "tech.ustedev.app",
  appName: "UsteDev",
  webDir: "public",
  server: {
    url: serverUrl,
    cleartext: serverUrl.startsWith("http://"),
    androidScheme: "https",
  },
  plugins: {
    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"],
    },
  },
};

export default config;
