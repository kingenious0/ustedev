"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Avatar, avatarColor } from "./Avatar";
import { Icon } from "./icons";
import { TedLogo } from "./Ted";
import { InstallPopup } from "./InstallPopup";

export interface ShellUser { username: string; avatar_url?: string | null; role?: string | null; is_founder?: boolean | null }
export interface ShellCommunity { slug: string; name: string; color?: string }

const NAV = [
  { href: "/", label: "Feed", icon: "home" as const },
  { href: "/projects", label: "Projects", icon: "folder" as const },
  { href: "/communities", label: "Communities", icon: "users" as const },
  { href: "/secrets", label: "Secrets", icon: "lock" as const },
  { href: "/collab", label: "Collab board", icon: "link" as const },
];

const AUTH_PATHS = ["/login", "/signup"];

export function AppShell({
  user,
  communities,
  unreadCount,
  children,
}: {
  user: ShellUser | null;
  communities: ShellCommunity[];
  unreadCount: number;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  async function signOut() {
    setMenuOpen(false);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.push("/login");
    router.refresh();
  }

  if (AUTH_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    return <>{children}</>;
  }

  const narrow = pathname.startsWith("/post/") || pathname === "/submit";
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <div className="min-h-screen bg-canvas text-tx-body font-sans">
      {/* Header */}
      <header className="sticky top-0 z-40 h-14 border-b border-line" style={{ background: "rgba(14,14,16,.9)", backdropFilter: "blur(10px)" }}>
        <div className="h-full px-3 sm:px-6 flex items-center gap-2 sm:gap-5 max-w-shell mx-auto">
          <Link href="/" className="flex items-center shrink-0" aria-label="UsteDev home">
            <TedLogo size={32} textSize={19} />
          </Link>

          <form
            className="hidden md:flex flex-1 max-w-[460px] mx-auto h-9 items-center justify-between px-3 rounded-btn border border-line-input text-tx-meta text-[14px]"
            style={{ background: "var(--search-bg)" }}
            onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`); }}
          >
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search posts, projects, people"
              aria-label="Search"
              className="flex-1 min-w-0 bg-transparent border-0 focus:outline-none text-tx-primary placeholder:text-tx-meta text-[14px]"
            />
            <kbd className="font-mono text-[12px] border border-line-emphasis rounded px-1.5 py-0.5 text-tx-meta">/</kbd>
          </form>

          <div className="flex items-center gap-2 sm:gap-3 ml-auto md:ml-0 shrink-0">
            <Link href="/search" aria-label="Search" className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-tx-body hover:text-tx-primary">
              <Icon name="search" size={18} />
            </Link>
            {user ? (
              <>
                <Link href="/submit" className="hidden sm:inline-flex items-center gap-1.5 bg-accent text-on-accent font-semibold text-[14px] px-4 py-2 rounded-btn min-h-[40px] hover:brightness-110 transition duration-state">
                  <Icon name="plus" size={16} /> Create
                </Link>
                <Link href="/notifications" aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"} className="relative inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-tx-body hover:text-tx-primary transition-colors duration-state">
                  <Icon name="bell" size={18} />
                  {unreadCount > 0 && <span aria-hidden="true" className="absolute top-2 right-2 w-2 h-2 rounded-full bg-accent" />}
                </Link>
                {user.role === "admin" && (
                  <Link href="/moderation" className="hidden lg:inline-flex font-mono text-[12px] text-tx-meta hover:text-accent transition-colors duration-state">moderation</Link>
                )}
                <div className="relative">
                  <button
                    type="button"
                    aria-label="Account menu"
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen((o) => !o)}
                    className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full"
                  >
                    <Avatar username={user.username} url={user.avatar_url} size={32} />
                  </button>
                  {menuOpen && (
                    <>
                      <button type="button" aria-label="Close menu" className="fixed inset-0 z-10 cursor-default" onClick={() => setMenuOpen(false)} />
                      <div role="menu" className="absolute right-0 top-[calc(100%+6px)] z-20 w-[200px] bg-surface border border-line rounded-card p-1.5 flex flex-col">
                        <div className="px-3 py-2 border-b border-line mb-1">
                          <p className="font-mono text-[12px] text-tx-primary truncate">@{user.username}</p>
                          <p className="font-mono text-[12px] text-tx-meta">{user.role === "admin" ? "admin" : "student developer"}</p>
                        </div>
                        <Link href={`/u/${user.username}`} role="menuitem" className="px-3 py-2.5 rounded-btn text-[14px] text-tx-body hover:bg-raised hover:text-tx-primary transition-colors duration-state min-h-[44px] inline-flex items-center">My profile</Link>
                        <Link href="/settings" role="menuitem" className="px-3 py-2.5 rounded-btn text-[14px] text-tx-body hover:bg-raised hover:text-tx-primary transition-colors duration-state min-h-[44px] inline-flex items-center">Settings</Link>
                        <Link href="/saved" role="menuitem" className="px-3 py-2.5 rounded-btn text-[14px] text-tx-body hover:bg-raised hover:text-tx-primary transition-colors duration-state min-h-[44px] inline-flex items-center">Saved items</Link>
                        <Link href="/notifications" role="menuitem" className="px-3 py-2.5 rounded-btn text-[14px] text-tx-body hover:bg-raised hover:text-tx-primary transition-colors duration-state min-h-[44px] inline-flex items-center">
                          Notifications{unreadCount > 0 ? <span className="ml-auto font-mono text-[12px] text-accent">{unreadCount} unread</span> : null}
                        </Link>
                        {user.role === "admin" && (
                          <Link href="/moderation" role="menuitem" className="px-3 py-2.5 rounded-btn text-[14px] text-tx-body hover:bg-raised hover:text-tx-primary transition-colors duration-state min-h-[44px] inline-flex items-center">Moderation</Link>
                        )}
                        {user.is_founder && (
                          <Link href="/founder/analytics" role="menuitem" className="px-3 py-2.5 rounded-btn text-[14px] text-accent hover:bg-raised transition-colors duration-state min-h-[44px] inline-flex items-center">Founder analytics</Link>
                        )}
                        <div className="border-t border-line mt-1 pt-1">
                          <button
                            type="button"
                            role="menuitem"
                            onClick={signOut}
                            className="w-full text-left px-3 py-2.5 rounded-btn text-[14px] font-medium min-h-[44px] transition-colors duration-state hover:bg-raised"
                            style={{ color: "var(--badge-error-text)" }}
                          >
                            Sign out
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link href="/login" className="text-[14px] text-tx-body hover:text-tx-primary px-2 py-2 min-h-[44px] inline-flex items-center">Sign in</Link>
                <Link href="/signup" className="inline-flex items-center bg-accent text-on-accent font-semibold text-[14px] px-4 py-2 rounded-btn min-h-[40px] hover:brightness-110 transition duration-state">Join UsteDev</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Body grid */}
      <div
        className={`mx-auto px-4 sm:px-6 pt-6 pb-28 md:pb-16 grid gap-8 ${
          narrow
            ? "max-w-wide lg:grid-cols-[minmax(0,1fr)_300px]"
            : "max-w-shell md:grid-cols-[196px_minmax(0,1fr)] lg:grid-cols-[196px_minmax(0,1fr)_300px]"
        }`}
      >
        {!narrow && (
          <aside className="hidden md:block">
            <nav aria-label="Primary" className="flex flex-col">
              {NAV.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active(l.href) ? "page" : undefined}
                  className={`flex items-center justify-between px-3 py-2 rounded-btn text-[14.5px] leading-[22px] transition-colors duration-state ${
                    active(l.href) ? "bg-raised text-tx-strong font-medium" : "text-tx-body hover:bg-row-hover hover:text-tx-primary"
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon name={l.icon} size={18} className={active(l.href) ? "text-accent" : "text-tx-meta"} />
                    {l.label}
                  </span>
                </Link>
              ))}
            </nav>
            {communities.length > 0 && (
              <>
                <div className="font-mono font-medium text-[12px] tracking-[0.04em] text-tx-meta px-3 pt-[18px] pb-1.5">communities</div>
                <nav aria-label="Communities" className="flex flex-col">
                  {communities.map((c) => (
                    <Link key={c.slug} href={`/c/${c.slug}`} className="flex items-center px-3 py-2 rounded-btn text-[14.5px] text-tx-body hover:bg-row-hover hover:text-tx-primary transition-colors duration-state">
                      <span aria-hidden="true" className="w-[10px] h-[10px] rounded-[3px] inline-block mr-2.5 shrink-0" style={{ background: c.color || avatarColor("c/" + c.slug) }} />
                      <span className="truncate">c/{c.slug}</span>
                    </Link>
                  ))}
                  <Link href="/communities" className="px-3 py-2 rounded-btn text-[14.5px] text-accent hover:brightness-110 inline-flex items-center gap-2 min-h-[40px]">
                    <Icon name="plus" size={15} /> Start a community
                  </Link>
                  <Link href="/communities" className="px-3 py-2 rounded-btn text-[14.5px] text-tx-meta hover:text-tx-primary inline-flex items-center min-h-[40px]">Browse all</Link>
                </nav>
              </>
            )}
            <p className="text-[13px] leading-[19px] text-tx-meta px-3 mt-6">Campus only. Be honest, not cruel.</p>
          </aside>
        )}

        <main className="min-w-0">{children}</main>

        {!narrow && <aside id="shell-right-rail" className="hidden lg:flex flex-col gap-4" aria-label="Sidebar" />}
        {narrow && <aside id="shell-right-rail" className="hidden lg:flex flex-col gap-4" aria-label="Sidebar" />}
      </div>

      {/* Mobile bottom tab bar */}
      <nav aria-label="Primary mobile" className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-line" style={{ background: "rgba(14,14,16,.95)", backdropFilter: "blur(10px)" }}>
        <div className="grid grid-cols-5">
          {[
            { href: "/", label: "Feed", icon: "home" as const },
            { href: "/projects", label: "Projects", icon: "folder" as const },
            { href: "/submit", label: "New", icon: "plus" as const, center: true },
            { href: "/secrets", label: "Secrets", icon: "lock" as const },
            { href: user ? `/u/${user.username}` : "/login", label: "Profile", icon: "user" as const },
          ].map((t) => (
            <Link
              key={t.label}
              href={t.href}
              aria-current={!t.center && active(t.href) ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-1 min-h-[56px] text-[12px] leading-[16px] ${t.center ? "" : active(t.href) ? "text-accent" : "text-tx-meta"}`}
            >
              {t.center ? (
                <span className="w-9 h-9 -mt-3 rounded-btn bg-accent text-on-accent grid place-items-center shadow-none border border-line">
                  <Icon name="plus" size={18} />
                </span>
              ) : (
                <Icon name={t.icon} size={19} />
              )}
              {t.label}
            </Link>
          ))}
        </div>
      </nav>

      <InstallPopup />
    </div>
  );
}
