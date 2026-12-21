"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Avatar, avatarColor } from "./Avatar";
import { Icon } from "./icons";
import { TedLogo } from "./Ted";
import { InstallPopup } from "./InstallPopup";
import { GetAppButton } from "./GetAppButton";
import { AccountSwitcher } from "./AccountSwitcher";

export interface ShellUser { username: string; avatar_url?: string | null; role?: string | null; is_founder?: boolean | null }
export interface ShellCommunity { slug: string; name: string; color?: string }

const NAV = [
  { href: "/", label: "Feed", icon: "home" as const },
  { href: "/projects", label: "Projects", icon: "folder" as const },
  { href: "/communities", label: "Communities", icon: "users" as const },
  { href: "/?filter=polls", label: "Polls", icon: "barChart" as const },
  { href: "/collab", label: "Collab board", icon: "link" as const },
];

const AUTH_PATHS = ["/login", "/signup"];

/** Product Hunt featured badge — scales to its container (sidebar/drawer), never fixed-width. */
function ProductHuntBadge() {
  return (
    <a
      href="https://www.producthunt.com/products/ustedev?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-ustedev"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="UsteDev on Product Hunt"
      className="block w-full max-w-[250px]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1373907&theme=dark&t=1797828997823"
        alt="UsteDev - Anonymous campus feed for USTED students | Product Hunt"
        width={250}
        height={54}
        loading="lazy"
        className="block w-full h-auto"
      />
    </a>
  );
}

export function AppShell({
  user,
  communities,
  unreadCount,
  switchAccounts = null,
  children,
}: {
  user: ShellUser | null;
  communities: ShellCommunity[];
  unreadCount: number;
  switchAccounts?: import("./AccountSwitcher").SwitchAccounts | null;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerTriggerRef = useRef<HTMLButtonElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => { setMenuOpen(false); setCreateOpen(false); setDrawerOpen(false); }, [pathname]);

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    drawerTriggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    drawerCloseRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeDrawer(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, closeDrawer]);

  /* Hide the tab bar while the mobile keyboard is up (visual viewport shrinks). */
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => setKeyboardOpen(window.innerHeight - vv.height > 120);
    update();
    vv.addEventListener("resize", update);
    return () => vv.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (!createOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setCreateOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [createOpen]);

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
  const hideTabBar = pathname.startsWith("/post/") || keyboardOpen;
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <div className="min-h-screen bg-canvas text-tx-body font-sans overflow-x-clip">
      {/* Header */}
      <header
        className="sticky top-0 z-40 border-b border-line"
        style={{ background: "rgba(14,14,16,.92)", backdropFilter: "blur(10px)", paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
        <div className="h-14 px-3 sm:px-6 flex items-center gap-2 sm:gap-5 max-w-shell mx-auto min-w-0">
          <button
            ref={drawerTriggerRef}
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            aria-haspopup="dialog"
            className="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] -ml-2 text-tx-body hover:text-tx-primary transition-colors duration-state shrink-0"
          >
            <Icon name="menu" size={20} />
          </button>
          <Link href="/" className="flex items-center shrink-0 min-w-0" aria-label="UsteDev home">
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

          <div className="flex items-center gap-1 sm:gap-3 ml-auto md:ml-0 shrink-0">
            {switchAccounts && (
              <span className="hidden xl:inline-flex">
                <AccountSwitcher accounts={switchAccounts} />
              </span>
            )}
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
                  {unreadCount > 0 && (
                    <span aria-hidden="true" className="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-on-accent text-[10px] leading-none font-bold grid place-items-center">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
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
                <Link href="/login" className="text-[14px] text-tx-body hover:text-tx-primary px-1.5 sm:px-2 py-2 min-h-[44px] inline-flex items-center shrink-0">Sign in</Link>
                <Link href="/signup" className="inline-flex items-center justify-center bg-accent text-on-accent font-semibold text-[14px] px-3 sm:px-4 py-2 rounded-btn min-h-[40px] hover:brightness-110 transition duration-state shrink-0 whitespace-nowrap">
                  <span className="sm:hidden">Join</span>
                  <span className="hidden sm:inline">Join UsteDev</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Body grid */}
      <div
        className={`mx-auto w-full max-w-[100vw] px-4 sm:px-6 pt-6 ${hideTabBar ? "pb-10" : "pb-[calc(var(--tab-bar-height,68px)+12px+env(safe-area-inset-bottom,0px))]"} md:pb-16 grid gap-6 md:gap-8 ${
          narrow
            ? "max-w-wide lg:grid-cols-[minmax(0,1fr)_300px]"
            : "max-w-shell lg:grid-cols-[196px_minmax(0,1fr)_300px]"
        }`}
      >
        {!narrow && (
          <aside className="hidden lg:block">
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
            <div className="px-3 mt-5">
              <GetAppButton />
            </div>
            <div className="px-3 mt-3">
              <ProductHuntBadge />
            </div>
            <p className="text-[13px] leading-[19px] text-tx-meta px-3 mt-6">What you can&apos;t say in the group chat. Be honest, not cruel.</p>
            <p className="text-[12px] text-tx-meta px-3 mt-1.5">
              <Link href="/rules" className="hover:text-tx-primary transition-colors duration-state">Rules</Link>
              <span aria-hidden="true"> · </span>
              <Link href="/privacy" className="hover:text-tx-primary transition-colors duration-state">Privacy</Link>
            </p>
            <p className="text-[12px] leading-[17px] text-tx-meta px-3 mt-1.5">Anonymous by default. Named when you build.</p>
            <p className="text-[11px] leading-[16px] text-tx-meta px-3 mt-1.5">
              UsteDev is an independent, student-led community. Not affiliated with USTED/AAMUSTED.
            </p>
          </aside>
        )}

        <main className="min-w-0 overflow-x-clip">{children}</main>

        {!narrow && <aside id="shell-right-rail" className="hidden lg:flex flex-col gap-4" aria-label="Sidebar" />}
        {narrow && <aside id="shell-right-rail" className="hidden lg:flex flex-col gap-4" aria-label="Sidebar" />}
      </div>

      {/* Mobile floating tab bar (hidden on post detail + while the keyboard is open) */}
      {!hideTabBar && (
        <>
          {createOpen && (
            <button
              type="button"
              aria-label="Close create menu"
              onClick={() => setCreateOpen(false)}
              className="md:hidden fixed inset-0 z-[45] bg-black/60 cursor-default"
            />
          )}
          {createOpen && (
            <div
              role="menu"
              aria-label="Create"
              className="pop-in md:hidden fixed z-50 inset-x-3 rounded-[20px] border border-line overflow-hidden"
              style={{ bottom: "calc(var(--tab-bar-height, 68px) + 24px + env(safe-area-inset-bottom, 0px))", background: "var(--tag-bg)" }}
            >
              {[
                { href: "/submit?type=post", title: "Gist", desc: "Say it. No name attached.", icon: <Icon name="rows" size={20} />, tileBg: "var(--badge-info-bg)", tileText: "var(--badge-info-text)" },
                { href: "/submit?type=poll", title: "Poll", desc: "Ask the campus to vote", icon: <Icon name="barChart" size={20} />, tileBg: "var(--badge-secret-bg)", tileText: "var(--badge-secret-text)" },
                { href: "/submit?type=project", title: "Project", desc: "Show something you built or need help with", icon: <Icon name="cube" size={20} />, tileBg: "var(--badge-collab-bg)", tileText: "var(--badge-collab-text)" },
              ].map((row, i) => (
                <Link
                  key={row.title}
                  role="menuitem"
                  href={row.href}
                  onClick={() => setCreateOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-3.5 min-h-[56px] transition-colors duration-state hover:bg-row-hover ${i > 0 ? "border-t border-line" : ""}`}
                >
                  <span aria-hidden="true" className="w-[44px] h-[44px] shrink-0 rounded-[12px] grid place-items-center" style={{ background: row.tileBg, color: row.tileText }}>
                    {row.icon}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[16px] leading-[21px] font-semibold text-tx-strong">{row.title}</span>
                    <span className="block truncate text-[12.5px] leading-[18px] text-tx-body">{row.desc}</span>
                  </span>
                </Link>
              ))}
            </div>
          )}
          <nav
            aria-label="Primary mobile"
            className="md:hidden fixed z-50 inset-x-3 rounded-[26px] border flex"
            style={{
              bottom: "calc(12px + env(safe-area-inset-bottom, 0px))",
              height: "var(--tab-bar-height, 68px)",
              background: "rgba(24,24,27,.94)",
              backdropFilter: "blur(8px)",
              borderColor: "#2a2a2f",
            }}
          >
            {([
              { href: "/", label: "Feed", icon: <Icon name="home" size={21} /> },
              { href: "/?filter=polls", label: "Polls", icon: <Icon name="barChart" size={21} /> },
            ] as const).map((t) => {
              const isActive = active(t.href);
              return (
                <Link
                  key={t.label}
                  href={t.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative flex-1 min-h-[44px] flex flex-col items-center justify-center gap-[3px] text-[12px] leading-[16px] transition-colors duration-state ${isActive ? "text-accent" : "text-tx-body hover:text-tx-primary"}`}
                >
                  {isActive && <span aria-hidden="true" className="absolute inset-x-1 inset-y-1.5 rounded-[18px]" style={{ background: "var(--badge-collab-bg)" }} />}
                  <span className="relative inline-flex">{t.icon}</span>
                  <span className="relative">{t.label}</span>
                </Link>
              );
            })}

            <button
              type="button"
              onClick={() => setCreateOpen((o) => !o)}
              aria-label={createOpen ? "Close create menu" : "Create"}
              aria-expanded={createOpen}
              aria-haspopup="menu"
              className="flex-1 min-h-[44px] flex items-center justify-center"
            >
              <span aria-hidden="true" className="w-[46px] h-[40px] rounded-[12px] bg-accent text-on-accent grid place-items-center">
                <Icon name={createOpen ? "x" : "plus"} size={20} />
              </span>
            </button>

            <Link
              href="/communities"
              aria-current={active("/communities") ? "page" : undefined}
              className={`relative flex-1 min-h-[44px] flex flex-col items-center justify-center gap-[3px] text-[12px] leading-[16px] transition-colors duration-state ${active("/communities") ? "text-accent" : "text-tx-body hover:text-tx-primary"}`}
            >
              {active("/communities") && <span aria-hidden="true" className="absolute inset-x-1 inset-y-1.5 rounded-[18px]" style={{ background: "var(--badge-collab-bg)" }} />}
              <span className="relative inline-flex"><Icon name="users" size={21} /></span>
              <span className="relative">Communities</span>
            </Link>
            <Link
              href={user ? `/u/${user.username}` : "/login"}
              aria-current={(user ? pathname.startsWith(`/u/${user.username}`) : pathname === "/login") ? "page" : undefined}
              aria-label={user ? `Profile, ${user.username}` : "Profile"}
              className={`relative flex-1 min-h-[44px] flex flex-col items-center justify-center gap-[3px] text-[12px] leading-[16px] transition-colors duration-state ${(user ? pathname.startsWith(`/u/${user.username}`) : pathname === "/login") ? "text-accent" : "text-tx-body hover:text-tx-primary"}`}
            >
              {(user ? pathname.startsWith(`/u/${user.username}`) : pathname === "/login") && <span aria-hidden="true" className="absolute inset-x-1 inset-y-1.5 rounded-[18px]" style={{ background: "var(--badge-collab-bg)" }} />}
              <span className="relative inline-flex">
                {user ? (
                  <>
                    <Avatar username={user.username} url={user.avatar_url} size={26} />
                    {unreadCount > 0 && (
                      <span aria-hidden="true" className="absolute -top-[1px] -right-[1px] w-[10px] h-[10px] rounded-full bg-accent" style={{ border: "2px solid #18181b" }} />
                    )}
                  </>
                ) : (
                  <Icon name="user" size={21} />
                )}
              </span>
              <span className="relative">Profile</span>
            </Link>
          </nav>
        </>
      )}

      {/* Mobile communities drawer (below lg; desktop uses the left sidebar) */}
      {drawerOpen && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            onClick={closeDrawer}
            className="lg:hidden fixed inset-0 z-[55] bg-black/60 cursor-default"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="pop-in lg:hidden fixed inset-y-0 left-0 z-[56] w-[85vw] max-w-[320px] bg-surface border-r border-line overflow-y-auto flex flex-col"
            style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
          >
            <div className="h-14 px-3 flex items-center justify-between border-b border-line shrink-0">
              <TedLogo size={28} textSize={17} />
              <button
                ref={drawerCloseRef}
                type="button"
                onClick={closeDrawer}
                aria-label="Close menu"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-tx-body hover:text-tx-primary transition-colors duration-state"
              >
                <Icon name="x" size={18} />
              </button>
            </div>

            <nav aria-label="Primary" className="flex flex-col px-2 py-2">
              {NAV.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active(l.href) ? "page" : undefined}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-btn text-[14.5px] leading-[22px] min-h-[44px] transition-colors duration-state ${active(l.href) ? "bg-raised text-tx-strong font-medium" : "text-tx-body hover:bg-row-hover hover:text-tx-primary"}`}
                >
                  <Icon name={l.icon} size={18} className={active(l.href) ? "text-accent" : "text-tx-meta"} />
                  {l.label}
                </Link>
              ))}
            </nav>

            {switchAccounts && (
              <div className="px-4 pt-3">
                <p className="font-mono font-medium text-[11px] tracking-[0.06em] text-tx-meta pb-1.5">ACTING AS</p>
                <AccountSwitcher accounts={switchAccounts} compact />
              </div>
            )}

            <p className="font-mono font-medium text-[11px] tracking-[0.06em] text-tx-meta px-4 pt-3 pb-1.5">CUSTOM FEEDS</p>
            <nav aria-label="Custom feeds" className="flex flex-col px-2">
              {[
                { href: "/", label: "All" },
                { href: "/?filter=gist", label: "Gist" },
                { href: "/?filter=questions", label: "Questions" },
                { href: "/?filter=projects", label: "Projects" },
                { href: "/?filter=polls", label: "Polls" },
              ].map((l) => (
                <Link
                  key={l.label}
                  href={l.href}
                  aria-current={active(l.href) ? "page" : undefined}
                  className={`flex items-center px-3 py-2 rounded-btn text-[14.5px] leading-[22px] min-h-[44px] transition-colors duration-state ${active(l.href) ? "bg-raised text-tx-strong font-medium" : "text-tx-body hover:bg-row-hover hover:text-tx-primary"}`}
                >
                  {l.label}
                </Link>
              ))}
            </nav>

            <p className="font-mono font-medium text-[11px] tracking-[0.06em] text-tx-meta px-4 pt-4 pb-1.5">COMMUNITIES</p>
            <nav aria-label="Communities" className="flex flex-col px-2">
              {communities.map((c) => (
                <Link
                  key={c.slug}
                  href={`/c/${c.slug}`}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-btn text-[14.5px] leading-[22px] text-tx-body hover:bg-row-hover hover:text-tx-primary transition-colors duration-state min-h-[44px]"
                >
                  <span aria-hidden="true" className="w-[10px] h-[10px] rounded-[3px] inline-block shrink-0" style={{ background: c.color || avatarColor("c/" + c.slug) }} />
                  <span className="truncate">c/{c.slug}</span>
                </Link>
              ))}
              <Link href="/communities" className="px-3 py-2 rounded-btn text-[14px] text-accent hover:brightness-110 inline-flex items-center min-h-[44px] transition duration-state">
                Browse all
              </Link>
            </nav>

            <div className="px-4 mt-3 mb-3 flex flex-col gap-2">
              <Link href="/communities" className="w-full inline-flex items-center justify-center gap-1.5 bg-accent text-on-accent font-semibold text-[14px] px-4 py-2.5 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state">
                <Icon name="plus" size={15} /> Start a community
              </Link>
              <GetAppButton />
              <ProductHuntBadge />
            </div>
            <p className="px-4 text-[12px] leading-[17px] text-tx-meta">Anonymous by default. Named when you build.</p>
            <p className="px-4 pb-6 mt-1.5 text-[11px] leading-[16px] text-tx-meta">
              What you can&apos;t say in the group chat. UsteDev is an independent, student-led community. Not affiliated with USTED/AAMUSTED.
            </p>
          </div>
        </>
      )}

      <InstallPopup />
    </div>
  );
}
