"use client";

import type { ReactNode } from "react";

/**
 * External link that records a repo click before the browser follows it.
 * keepalive lets the request finish while the new tab opens.
 */
export function TrackedRepoLink({
  postId,
  href,
  className,
  children,
}: {
  postId: string;
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={className}
      onClick={() => {
        fetch(`/api/posts/${postId}/repo-click`, { method: "POST", keepalive: true }).catch(() => undefined);
      }}
    >
      {children}
    </a>
  );
}
