import type { Metadata } from "next";
import "./globals.css";
import { Grain } from "@/components/Grain";
import { TopBar } from "@/components/TopBar";
import { getCurrentUser } from "@/server/auth";

export const metadata: Metadata = {
  title: "Ustedev — campus developer community",
  description: "A campus-only developer community for AAMUSTED students. Projects, discussions, collab, and secrets.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <html lang="en" className="dark">
      <body className="bg-canvas text-text-primary font-body min-h-screen antialiased relative">
        <Grain />
        <TopBar user={user ? { username: user.username, avatar_url: user.avatar_url, role: user.role } : null} />
        <main className="max-w-[720px] mx-auto px-lg py-xl">{children}</main>
        <footer className="border-t border-border-subtle mt-2xl">
          <div className="max-w-[720px] mx-auto px-lg py-lg flex items-center justify-between gap-md flex-wrap">
            <span className="font-label text-label-sm text-text-faint">Ustedev — campus-only. Be honest, not cruel.</span>
            <span className="font-label text-label-sm text-text-faint">AAMUSTED · Kumasi</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
