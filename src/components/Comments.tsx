"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Avatar } from "./Avatar";
import { VotePill } from "./VotePill";
import { ReportInline } from "./ReportInline";
import { Badge, RoleBadge } from "./ui";
import { Ted } from "./Ted";
import { MentionText } from "./MentionText";
import { MentionTextarea } from "./MentionTextarea";
import { timeAgo } from "@/lib/format";

export interface CommentNode {
  id: string;
  body: string;
  authorUsername: string | null;
  authorAvatarUrl: string | null;
  isAnonymous: boolean;
  isOp: boolean;
  isMine: boolean;
  isAdmin: boolean;
  isFounder: boolean;
  saved: boolean;
  editedAt: string | null;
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
      <MentionTextarea
        id={`comment-${targetId}-${parentId || "root"}`}
        ariaLabel={isSecret ? "Reply anonymously" : "Add a comment"}
        value={body}
        onChange={setBody}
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

function CommentSaveButton({ commentId, initialSaved, isLoggedIn }: { commentId: string; initialSaved: boolean; isLoggedIn: boolean }) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  return (
    <button
      type="button"
      aria-label={saved ? "Unsave comment" : "Save comment"}
      aria-pressed={saved}
      onClick={async () => {
        if (!isLoggedIn) { router.push("/login"); return; }
        const prev = saved;
        setSaved(!prev);
        try {
          const res = await fetch("/api/saves", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ target_type: "comment", target_id: commentId }),
          });
          if (res.status === 401) { setSaved(prev); router.push("/login"); return; }
          const data = await res.json().catch(() => null);
          if (!res.ok || !data) { setSaved(prev); return; }
          setSaved(data.saved);
        } catch { setSaved(prev); }
      }}
      className={`inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-btn transition-colors duration-state ${saved ? "text-accent" : "text-tx-meta hover:text-tx-primary"}`}
    >
      <span className={saved ? "[&_path]:fill-current" : ""}>
        <svg width={15} height={15} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 2.5h8V14l-4-2.8L4 14z" />
        </svg>
      </span>
    </button>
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
  const [editing, setEditing] = useState(false);
  const [editBody, setEditBody] = useState(node.body);
  const [editError, setEditError] = useState("");
  const [saving, setSaving] = useState(false);
  const anonymous = node.isAnonymous || isSecret;

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editBody.trim() || saving) return;
    setSaving(true);
    setEditError("");
    try {
      const res = await fetch(`/api/comments/${node.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ body: editBody.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setEditError(data.error || "Could not save that edit."); return; }
      setEditing(false);
      router.refresh();
    } catch {
      setEditError("Could not save that edit.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div id={`comment-${node.id}`} className={`scroll-mt-24 ${depth > 0 ? "ml-4 sm:ml-7 pl-4 border-l border-line-input" : ""}`}>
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
                <RoleBadge isFounder={node.isFounder} isAdmin={node.isAdmin} />
              </>
            )}
            <span>· {timeAgo(node.createdAt)}</span>
            {node.editedAt && <span>· edited</span>}
          </div>

          {!collapsed && (
            <>
              {editing ? (
                <form onSubmit={saveEdit} className="mt-2 max-w-[560px]">
                  <label htmlFor={`edit-comment-${node.id}`} className="sr-only">Edit comment</label>
                  <MentionTextarea
                    id={`edit-comment-${node.id}`}
                    ariaLabel="Edit comment"
                    value={editBody}
                    onChange={setEditBody}
                    rows={3}
                    maxLength={4000}
                    className="w-full box-border border border-line-input bg-surface rounded-btn px-3 py-2.5 text-[15px] leading-[23px] text-tx-primary focus:border-accent focus:outline-none resize-y transition-colors duration-state"
                  />
                  {editError && <p className="text-[13px] mt-1.5" style={{ color: "var(--badge-error-text)" }} role="alert">{editError}</p>}
                  <div className="flex items-center gap-3 mt-2">
                    <button type="submit" disabled={!editBody.trim() || saving} className="bg-accent text-on-accent font-semibold text-[13px] px-3.5 py-2 rounded-btn min-h-[40px] disabled:opacity-50 disabled:pointer-events-none hover:brightness-110 transition duration-state">
                      {saving ? "Saving..." : "Save edit"}
                    </button>
                    <button type="button" onClick={() => { setEditing(false); setEditBody(node.body); setEditError(""); }} className="text-[13px] text-tx-meta hover:text-tx-primary min-h-[44px] px-1">
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <p className="text-[15px] leading-[23px] text-tx-reading whitespace-pre-wrap mt-1"><MentionText text={node.body} /></p>
              )}
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <VotePill targetType="comment" targetId={node.id} score={node.score} vote={node.vote} layout="horizontal" />
                <button
                  type="button"
                  onClick={() => setReplyOpen((o) => !o)}
                  className="text-[13px] text-tx-meta hover:text-tx-primary transition-colors duration-state min-h-[44px] px-2"
                >
                  Reply
                </button>
                {node.isMine && !editing && (
                  <button
                    type="button"
                    onClick={() => { setEditing(true); setReplyOpen(false); }}
                    className="text-[13px] text-tx-meta hover:text-tx-primary transition-colors duration-state min-h-[44px] px-2"
                  >
                    Edit
                  </button>
                )}
                <ReportInline targetId={node.id} targetType="comment" />
                <CommentSaveButton commentId={node.id} initialSaved={node.saved} isLoggedIn={isLoggedIn} />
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
  showForm = true,
}: {
  tree: CommentNode[];
  total: number;
  targetId: string;
  targetType: "post" | "secret";
  isSecret?: boolean;
  isLoggedIn: boolean;
  showForm?: boolean;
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
            <Ted state={isSecret ? "secret" : "idle"} size={46} />
            <p className="text-center text-tx-meta font-mono text-[12px]">Nothing here yet. Be the first.</p>
          </div>
        )}
        {tree.map((node) => (
          <CommentItem key={node.id} node={node} targetId={targetId} targetType={targetType} isSecret={isSecret} isLoggedIn={isLoggedIn} depth={0} />
        ))}
      </div>
      {showForm && (
        <div className="mt-5">
          <CommentForm targetId={targetId} targetType={targetType} isSecret={isSecret} isLoggedIn={isLoggedIn} />
        </div>
      )}
    </section>
  );
}
