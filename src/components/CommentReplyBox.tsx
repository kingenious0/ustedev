"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CommentForm } from "./Comments";

export function CommentReplyBox({
  postId,
  commentId,
  authorUsername,
  initialOpen = false,
  isLoggedIn,
  username = "",
  viewerIsOp = false,
  viewerAlias = "",
}: {
  postId: string;
  commentId: string;
  authorUsername: string | null;
  initialOpen?: boolean;
  isLoggedIn: boolean;
  username?: string;
  viewerIsOp?: boolean;
  viewerAlias?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(initialOpen && isLoggedIn);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          if (!isLoggedIn) { router.push("/login"); return; }
          setOpen(true);
        }}
        className="w-full text-left border border-line-input bg-surface rounded-[10px] px-3.5 py-3 min-h-[56px] text-tx-meta text-[14.5px] hover:border-line-emphasis transition-colors duration-state"
      >
        Reply{authorUsername ? ` to @${authorUsername}` : ""}...
      </button>
    );
  }

  return (
    <CommentForm
      targetId={postId}
      targetType="post"
      parentId={commentId}
      isLoggedIn={isLoggedIn}
      username={username}
      viewerIsOp={viewerIsOp}
      viewerAlias={viewerAlias}
      onDone={() => setOpen(false)}
      onCancel={() => setOpen(false)}
    />
  );
}
