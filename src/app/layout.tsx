import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { ServiceWorker } from "@/components/ServiceWorker";
import { getCurrentUser } from "@/server/auth";
import { listCommunities, countUnreadNotifications } from "@/server/repos";

const geistSans = localFont({
  src: [
    { path: "../fonts/geist-sans-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/geist-sans-500.woff2", weight: "500", style: "normal" },
    { path: "../fonts/geist-sans-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-geist",
  display: "swap",
  fallback: ["system-ui", "-apple-system", '"Segoe UI"', "sans-serif"],
});
const geistMono = localFont({
  src: [
    { path: "../fonts/geist-mono-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/geist-mono-500.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-geist-mono",
  display: "swap",
  fallback: ["ui-monospace", "monospace"],
});

export const metadata: Metadata = {
  title: "UsteDev — campus developer community",
  description: "A campus-only developer community for AAMUSTED students. Projects, discussions, collab, and secrets.",
  applicationName: "UsteDev",
  appleWebApp: { capable: true, title: "UsteDev", statusBarStyle: "black-translucent" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#0e0e10",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const [communitiesRes, unreadCount] = await Promise.all([
    listCommunities(6),
    user ? countUnreadNotifications(user.$id) : Promise.resolve(0),
  ]);
  return (
    <html lang="en" className={`dark ${geistSans.variable} ${geistMono.variable}`}>
      <body className="bg-canvas font-sans antialiased">
        <ServiceWorker />
        <AppShell
          user={user ? { username: user.username, avatar_url: user.avatar_url, role: user.role, is_founder: user.is_founder } : null}
          communities={communitiesRes.rows.map((c) => ({ slug: c.slug, name: c.name, color: c.color ?? "#7cb4ff" }))}
          unreadCount={unreadCount}
        >
          {children}
        </AppShell>
      </body>
    </html>
  );
}
