"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Avatar } from "./Avatar";
import { VotePill } from "./VotePill";
import { ReportInline } from "./ReportInline";
import { Badge } from "./ui";
import { Ted } from "./Ted";
import { timeAgo } from "@/lib/format";

export interface CommentNode {
  id: string;
  body: string;
  authorUsername: string | null;
  authorAvatarUrl: string | null;
  isAnonymous: boolean;
  isOp: boolean;
  adminAuthor: string | null;
  score: number;
  vote: number | null;
  createdAt: string;
  children: CommentNode[];
}

export function CommentForm({
  targetId,
  targetType,
  parentId = "",
  isSecret = false,
  isLoggedIn,
  compact = false,
  onDone,
}: {
  targetId: string;
  targetType: "post" | "secret";
  parentId?: string;
  isSecret?: boolean;
  isLoggedIn: boolean;
  compact?: boolean;
  onDone?: () => void;
}) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ target_id: targetId, target_type: targetType, body: body.trim(), parent_id: parentId }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) { router.push("/login"); return; }
      if (!res.ok) { setError(data.error || "Could not post that."); return; }
      setBody("");
      if (onDone) onDone();
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  const placeholder = isSecret ? "Reply anonymously..." : parentId ? "Reply..." : "Add to the discussion...";

  if (!isLoggedIn) {
    return (
      <button
        type="button"
        onClick={() => router.push("/login")}
        className="w-full text-left border border-line-input bg-surface rounded-[10px] px-3.5 py-3 min-h-[56px] text-tx-meta text-[14.5px] hover:border-line-emphasis transition-colors duration-state"
      >
        {placeholder}
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="border border-line-input bg-surface rounded-[10px] px-3.5 py-3">
      <label htmlFor={`comment-${targetId}-${parentId || "root"}`} className="sr-only">
        {isSecret ? "Reply anonymously" : "Add a comment"}
      </label>
      <textarea
        id={`comment-${targetId}-${parentId || "root"}`}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={compact ? 2 : 3}
        placeholder={placeholder}
        className="w-full bg-transparent border-0 focus:outline-none resize-y text-[15px] leading-[23px] text-tx-primary placeholder:text-tx-meta"
      />
      {isSecret && <p className="text-[12.5px] text-tx-meta mt-1">Replies are anonymous. Admins still see them. Be honest, not cruel.</p>}
      {error && <p className="text-[13px] mt-2" style={{ color: "var(--badge-error-text)" }}>{error}</p>}
      <div className="flex justify-end mt-2">
        <button
          type="submit"
          disabled={!body.trim() || busy}
          className="bg-accent text-on-accent font-semibold text-[14px] px-4 py-2 rounded-btn min-h-[40px] disabled:opacity-50 disabled:pointer-events-none hover:brightness-110 transition duration-state"
        >
          {busy ? "Posting..." : isSecret ? "Reply anonymously" : "Comment"}
        </button>
      </div>
    </form>
  );
}

function CommentItem({
  node,
  targetId,
  targetType,
  isSecret,
  isLoggedIn,
  depth,
}: {
  node: CommentNode;
  targetId: string;
  targetType: "post" | "secret";
  isSecret: boolean;
  isLoggedIn: boolean;
  depth: number;
}) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const anonymous = node.isAnonymous || isSecret;

  return (
    <div className={depth > 0 ? "ml-4 sm:ml-7 pl-4 border-l border-line-input" : ""}>
      <div className="flex gap-3 py-3.5">
        {!anonymous && node.authorAvatarUrl !== undefined && node.authorUsername && (
          <Avatar username={node.authorUsername} url={node.authorAvatarUrl} size={32} />
        )}
        {anonymous && <Avatar username="anon" size={32} />}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-tx-meta">
            {anonymous ? (
              <>
                <span className="font-medium text-tx-primary">Anon</span>
                {node.adminAuthor && <span className="text-tx-meta">· author (visible to you only) · @{node.adminAuthor}</span>}
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => node.authorUsername && router.push(`/u/${node.authorUsername}`)}
                  className="font-medium text-tx-primary hover:text-accent transition-colors duration-state"
                >
                  @{node.authorUsername}
                </button>
                {node.isOp && <Badge variant="collab">OP</Badge>}
              </>
            )}
            <span>· {timeAgo(node.createdAt)}</span>
          </div>

          {!collapsed && (
            <>
              <p className="text-[15px] leading-[23px] text-tx-reading whitespace-pre-wrap mt-1">{node.body}</p>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <VotePill targetType="comment" targetId={node.id} score={node.score} vote={node.vote} layout="horizontal" />
                <button
                  type="button"
                  onClick={() => setReplyOpen((o) => !o)}
                  className="text-[13px] text-tx-meta hover:text-tx-primary transition-colors duration-state min-h-[44px] px-2"
                >
                  Reply
                </button>
                <ReportInline targetId={node.id} targetType="comment" />
              </div>
              {replyOpen && (
                <div className="mt-3 max-w-[560px]">
                  <CommentForm
                    targetId={targetId}
                    targetType={targetType}
                    parentId={node.id}
                    isSecret={isSecret}
                    isLoggedIn={isLoggedIn}
                    compact
                    onDone={() => setReplyOpen(false)}
                  />
                </div>
              )}
            </>
          )}
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-expanded={!collapsed}
          className="shrink-0 self-start text-[12.5px] text-tx-meta hover:text-tx-primary transition-colors duration-state min-h-[44px] min-w-[44px] px-1"
        >
          {collapsed ? `+ ${1 + countNodes(node.children)}` : "−"}
        </button>
      </div>
      {!collapsed && node.children.map((child) => (
        <CommentItem key={child.id} node={child} targetId={targetId} targetType={targetType} isSecret={isSecret} isLoggedIn={isLoggedIn} depth={depth + 1} />
      ))}
    </div>
  );
}

function countNodes(nodes: CommentNode[]): number {
  return nodes.reduce((acc, n) => acc + 1 + countNodes(n.children), 0);
}

export function CommentThread({
  tree,
  total,
  targetId,
  targetType,
  isSecret = false,
  isLoggedIn,
}: {
  tree: CommentNode[];
  total: number;
  targetId: string;
  targetType: "post" | "secret";
  isSecret?: boolean;
  isLoggedIn: boolean;
}) {
  return (
    <section id="comments" className="mt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-medium text-tx-primary">
          {total} {total === 1 ? "comment" : "comments"}
        </h2>
      </div>
      <div className="mt-2 divide-y divide-line">
        {tree.length === 0 && (
          <div className="py-8 flex flex-col items-center gap-3">
            <Ted variant={isSecret ? "secret" : "default"} size={46} />
            <p className="text-center text-tx-meta font-mono text-[12px]">Nothing here yet. Be the first.</p>
          </div>
        )}
        {tree.map((node) => (
          <CommentItem key={node.id} node={node} targetId={targetId} targetType={targetType} isSecret={isSecret} isLoggedIn={isLoggedIn} depth={0} />
        ))}
      </div>
      <div className="mt-5">
        <CommentForm targetId={targetId} targetType={targetType} isSecret={isSecret} isLoggedIn={isLoggedIn} />
      </div>
    </section>
  );
}
