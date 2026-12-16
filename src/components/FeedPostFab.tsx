"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "./icons";

/**
 * Floating Post button for mobile: appears once the user has scrolled
 * past the composer at the top of the feed, so posting is always one
 * tap away without scrolling back up. Sits above the floating tab bar
 * and hides while the keyboard is open.
 */
export function FeedPostFab({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [visible, setVisible] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => setKeyboardOpen(window.innerHeight - vv.height > 120);
    update();
    vv.addEventListener("resize", update);
    return () => vv.removeEventListener("resize", update);
  }, []);

  if (!visible || keyboardOpen) return null;

  return (
    <Link
      href={isLoggedIn ? "/submit?type=discussion" : "/signup"}
      aria-label={isLoggedIn ? "Create a post" : "Join to post"}
      className="pop-in md:hidden fixed z-40 right-4 inline-flex items-center gap-1.5 bg-accent text-on-accent font-semibold text-[14px] px-4 rounded-full min-h-[48px] border border-line hover:brightness-110 transition duration-state"
      style={{ bottom: "calc(var(--tab-bar-height, 68px) + 24px + env(safe-area-inset-bottom, 0px))" }}
    >
      <Icon name="plus" size={17} /> {isLoggedIn ? "Post" : "Join"}
    </Link>
  );
}
