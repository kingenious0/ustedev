/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { NativePush } from "@/components/NativePush";
import { PostHogProvider } from "@/components/PostHogProvider";
import { tables } from "@/server/appwrite";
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
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.ustedev.tech"),
  title: { default: "UsteDev", template: "%s · UsteDev" },
  description: "The USTED campus feed. Post anonymously, ask anything, and show what you build.",
  applicationName: "UsteDev",
  manifest: "/site.webmanifest",
  appleWebApp: { capable: true, title: "UsteDev", statusBarStyle: "black-translucent" },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon-180.png",
    shortcut: "/favicon.ico",
  },
  openGraph: {
    // Matches head-snippet.html from brand pack v2. Versioned image URL busts
    // stale share-preview caches (WhatsApp/Facebook/X) that key on the URL.
    title: "UsteDev: Say it. No name attached.",
    description: "The USTED campus feed. Post anonymously, ask anything, and show what you build.",
    type: "website",
    images: [{ url: "/og-image-1200x630-v2.png", width: 1200, height: 630, alt: "UsteDev: Say it. No name attached." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "UsteDev: Say it. No name attached.",
    description: "The USTED campus feed. Post anonymously, ask anything, and show what you build.",
    images: ["/og-image-1200x630.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0e0e10",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const [communitiesRes, unreadCount] = await Promise.all([
    listCommunities(6),
    user ? countUnreadNotifications(user.$id) : Promise.resolve(0),
  ]);
  // Admin switcher: only admins/founders get the candidate accounts list.
  const isAdminUser = !!user && (user.role === "admin" || !!user.is_founder);
  const [personasRes, likeBotsRes] = isAdminUser
    ? await Promise.all([
        tables.users.list({ queries: (q: any) => [q.equal("is_manual_persona", true), q.limit(50)] }).catch(() => ({ rows: [] as any[] })),
        tables.users.list({ queries: (q: any) => [q.equal("is_bot", true), q.limit(100)] }).catch(() => ({ rows: [] as any[] })),
      ])
    : [{ rows: [] as any[] }, { rows: [] as any[] }];
  const switchAccounts = isAdminUser
    ? {
        founder: { id: user!.$id, username: user!.username },
        personas: (personasRes.rows as any[]).map((u) => ({ id: String(u.$id), username: String(u.username) })),
        bots: (likeBotsRes.rows as any[]).map((u) => ({ id: String(u.$id), username: String(u.username) })),
      }
    : null;
  return (
    <html lang="en" className={`dark ${geistSans.variable} ${geistMono.variable}`}>
      <body className="bg-canvas font-sans antialiased">
        <ServiceWorker />
        <PostHogProvider userId={user?.$id ?? null} role={user?.role ?? null} />
        <NativePush authenticated={!!user} />
        <AppShell
          user={user ? { username: user.username, avatar_url: user.avatar_url, role: user.role, is_founder: user.is_founder } : null}
          communities={communitiesRes.rows.map((c) => ({ slug: c.slug, name: c.name, color: c.color ?? "#7cb4ff" }))}
          unreadCount={unreadCount}
          switchAccounts={switchAccounts}
        >
          {children}
        </AppShell>
      </body>
    </html>
  );
}
