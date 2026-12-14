"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Feed body text capped at N lines with a "Read more" link to the detail page
 * (where the full text lives). The link only renders when the text actually
 * overflows the clamp, so short posts are untouched.
 *
 * Pass the clamp class literally (e.g. "line-clamp-3") so Tailwind sees it.
 */
export function ReadMoreBody({
  href,
  className = "",
  wrapperClassName = "",
  linkClassName = "",
  children,
}: {
  href: string;
  className?: string;
  wrapperClassName?: string;
  linkClassName?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [overflow, setOverflow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setOverflow(el.scrollHeight > el.clientHeight + 1);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [children]);

  return (
    <div className={wrapperClassName}>
      <p ref={ref} className={className}>
        {children}
      </p>
      {overflow && (
        <Link
          href={href}
          className={`inline-flex items-center min-h-[32px] text-[13.5px] text-accent hover:brightness-110 transition duration-state ${linkClassName}`}
        >
          Read more
        </Link>
      )}
    </div>
  );
}
