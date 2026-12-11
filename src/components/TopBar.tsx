"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Avatar } from "./Avatar";

export interface TopUser { username: string; avatar_url?: string | null; role?: string | null }

const LINKS = [
  { href: "/", label: "Feed" },
  { href: "/projects", label: "Projects" },
  { href: "/collab", label: "Collab board" },
  { href: "/communities", label: "Communities" },
  { href: "/secrets", label: "Secrets" },
];

export function TopBar({ user }: { user: TopUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="w-full h-[52px] bg-canvas border-b border-border-hairline sticky top-0 z-40">
      <div className="max-w-[720px] mx-auto px-lg h-full flex items-center justify-between gap-lg">
        <div className="flex items-center gap-lg min-w-0">
          <Link href="/" className="font-label text-label-md text-text-primary tracking-tight shrink-0">Ustedev</Link>
          <nav className="hidden md:flex items-center gap-md">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`relative font-label text-label-md py-1 transition-colors duration-state-change ease-state-change ${
                  active(l.href) ? "text-text-primary after:absolute after:left-0 after:right-0 after:-bottom-[13px] after:h-[2px] after:bg-accent" : "text-text-meta hover:text-accent"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-md shrink-0">
          {user?.role === "admin" && (
            <Link href="/moderation" className="font-label text-label-md text-text-meta hover:text-accent transition-colors duration-state-change ease-state-change">Moderation</Link>
          )}
          {user ? (
            <>
              <Link href="/submit" className="font-label text-label-md text-accent hover:text-text-primary transition-colors duration-state-change ease-state-change">Post</Link>
              <Link href={`/u/${user.username}`} aria-label="Your profile">
                <Avatar username={user.username} url={user.avatar_url} size={28} />
              </Link>
              <button type="button" onClick={logout} className="font-label text-label-md text-text-meta hover:text-danger transition-colors duration-state-change ease-state-change hidden sm:block">Sign out</button>
            </>
          ) : (
            <>
              <Link href="/login" className="font-label text-label-md text-text-meta hover:text-accent transition-colors duration-state-change ease-state-change">Sign in</Link>
              <Link href="/signup" className="font-label text-label-md text-accent hover:text-text-primary transition-colors duration-state-change ease-state-change">Join Ustedev</Link>
            </>
          )}
        </div>
      </div>
      <nav className="md:hidden border-t border-border-subtle">
        <div className="max-w-[720px] mx-auto px-lg flex items-center gap-md overflow-x-auto py-2">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`font-label text-label-md whitespace-nowrap ${active(l.href) ? "text-accent" : "text-text-meta"}`}>{l.label}</Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
