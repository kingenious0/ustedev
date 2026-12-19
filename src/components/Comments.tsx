"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Avatar } from "./Avatar";
import { VotePill } from "./VotePill";
import { ShareButton } from "./ShareButton";
import { Hideable, hideItem } from "./Hideable";
import { Icon } from "./icons";
import { REPORT_REASONS } from "@/lib/validation";
import { Badge, RoleBadge, VerifiedBadge, FlairLabel } from "./ui";
import { Ted } from "./Ted";
import { MentionText } from "./MentionText";
import { MentionTextarea } from "./MentionTextarea";
import { timeAgo } from "@/lib/format";
import { COMMUNITY_PALETTE } from "@/lib/communities";
import { aliasColorIndex } from "@/lib/alias-display";
import { AliasAvatar } from "./AliasAvatar";
import { CommentIdentityChip, IdentityWarning, useAnonymousCaptureGuard } from "./IdentitySwitch";

export interface CommentNode {
  id: string;
  body: string;
  authorUsername: string | null;
  authorAvatarUrl: string | null;
  /** Public alias snapshot for anonymous comments ("Anonymous Kenkey"); null for named. */
  aliasName: string | null;
  aliasColorIndex: number;
  isAnonymous: boolean;
  isOp: boolean;
  isMine: boolean;
  deleted?: boolean;
  isAdmin: boolean;
  isFounder: boolean;
  isVerified?: boolean;
  flairLevel?: string;
  flairDept?: string;
  saved: boolean;
  editedAt: string | null;
  score: number;
  vote: number | null;
  createdAt: string;
  children: CommentNode[];
}

export { AliasAvatar } from "./AliasAvatar";

export function CommentForm({
  targetId,
  targetType,
  parentId = "",
  isSecret = false,
  isLoggedIn,
  compact = false,
  onDone,
  onCancel,
  username = "",
  viewerIsOp = false,
  viewerAlias = "",
}: {
  targetId: string;
  targetType: "post" | "secret";
  parentId?: string;
  isSecret?: boolean;
  isLoggedIn: boolean;
  compact?: boolean;
  onDone?: () => void;
  onCancel?: () => void;
  username?: string;
  viewerIsOp?: boolean;
  /** The viewer's alias in this thread, when one already exists (composer preview). */
  viewerAlias?: string;
}) {
  useAnonymousCaptureGuard(true);
  const router = useRouter();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [postAsMe, setPostAsMe] = useState(false);
  const [opConfirmed, setOpConfirmed] = useState(false);
  const [support, setSupport] = useState<{ message: string; counselling_contact: string; emergency_contact: string } | null>(null);

  const needsOpConfirm = postAsMe && viewerIsOp && !opConfirmed;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim() || busy || needsOpConfirm) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          target_id: targetId, target_type: targetType, body: body.trim(), parent_id: parentId,
          post_as_me: postAsMe, confirm_op_reveal: opConfirmed,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) { router.push("/login"); return; }
      if (!res.ok) { setError(data.error || "Could not post that."); return; }
      setBody("");
      setPostAsMe(false);
      setOpConfirmed(false);
      if (data.support) {
        setSupport(data.support);
        router.refresh();
        return;
      }
      if (onDone) onDone();
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  const placeholder = postAsMe ? (parentId ? "Reply..." : "Say something...") : parentId ? "Reply anonymously..." : "Say something anonymously...";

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
        Add a comment
      </label>
      <MentionTextarea
        id={`comment-${targetId}-${parentId || "root"}`}
        ariaLabel="Add a comment"
        value={body}
        onChange={setBody}
        rows={compact ? 2 : 3}
        placeholder={placeholder}
        className="w-full bg-transparent border-0 focus:outline-none resize-none min-h-[100px] sm:min-h-[120px] text-[15px] leading-[23px] text-tx-primary placeholder:text-tx-meta"
      />
      {postAsMe && viewerIsOp && !opConfirmed && (
        <div className="mt-2 flex flex-col gap-2">
          <IdentityWarning strong />
          <button
            type="button"
            onClick={() => setOpConfirmed(true)}
            className="self-start inline-flex items-center justify-center px-3.5 py-2 rounded-btn border border-line-input text-[13px] font-semibold text-tx-body hover:text-tx-primary hover:border-line-emphasis min-h-[40px] transition-colors duration-state"
          >
            Post as me anyway
          </button>
        </div>
      )}
      {postAsMe && !viewerIsOp && (
        <div className="mt-2"><IdentityWarning /></div>
      )}
      {support && (
        <div className="mt-2 border border-line-emphasis rounded-card px-3.5 py-3 bg-inset" role="status">
          <p className="text-[13.5px] leading-[20px] text-tx-primary">{support.message}</p>
          <p className="text-[13px] leading-[19px] text-tx-body mt-1">{support.counselling_contact}</p>
          <p className="text-[13px] leading-[19px] text-tx-body">{support.emergency_contact}</p>
        </div>
      )}
      {error && <p className="text-[13px] mt-2" style={{ color: "var(--badge-error-text)" }}>{error}</p>}
      <div className="flex items-center gap-2 mt-2">
        <CommentIdentityChip
          username={username}
          postAsMe={postAsMe}
          onToggle={() => { setPostAsMe((v) => !v); setOpConfirmed(false); }}
        />
        <span className="flex-1" />
        {onCancel && (
          <button type="button" onClick={onCancel} className="text-[13.5px] text-tx-meta hover:text-tx-primary min-h-[44px] px-3">
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={!body.trim() || busy || needsOpConfirm}
          className="bg-accent text-on-accent font-semibold text-[14px] px-4 py-2 rounded-btn min-h-[40px] disabled:opacity-50 disabled:pointer-events-none hover:brightness-110 transition duration-state"
        >
          {busy ? "Posting..." : postAsMe ? "Comment" : "Post anonymously"}
        </button>
      </div>
      {!postAsMe && viewerAlias && (
        <div className="flex items-center gap-2.5 mt-2">
          <AliasAvatar aliasName={viewerAlias} colorIndex={aliasColorIndex(viewerAlias)} size={40} withName />
          <p className="text-[12.5px] text-tx-meta min-w-0">You&apos;ll appear as <span className="text-tx-primary font-medium">{viewerAlias}</span> in this thread.</p>
        </div>
      )}
      <p className="text-[12px] leading-[17px] text-tx-meta mt-1.5">Your name is never shown to other students unless you choose to post as you.</p>
    </form>
  );
}

export function CommentSaveButton({ commentId, initialSaved, isLoggedIn, withLabel = false }: { commentId: string; initialSaved: boolean; isLoggedIn: boolean; withLabel?: boolean }) {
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
      className={`inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-btn transition-colors duration-state ${withLabel ? "h-8 px-2.5 gap-1.5 text-[13px]" : ""} ${saved ? "text-accent" : "text-tx-meta hover:text-tx-primary"}`}
    >
      <span className={saved ? "[&_path]:fill-current" : ""}>
        <svg width={15} height={15} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 2.5h8V14l-4-2.8L4 14z" />
        </svg>
      </span>
      {withLabel && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}

const COMMENT_MENU_ITEM =
  "w-full text-left px-3 py-2.5 rounded-btn text-[14px] text-tx-body hover:bg-raised hover:text-tx-primary transition-colors duration-state min-h-[40px] inline-flex items-center gap-2";

function CommentMenu({
  commentId,
  copyHref,
  isMine,
  isLoggedIn,
  onEdit,
  isAdminViewer = false,
}: {
  commentId: string;
  copyHref: string;
  isMine: boolean;
  isLoggedIn: boolean;
  onEdit: () => void;
  isAdminViewer?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [reported, setReported] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminReason, setAdminReason] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  function close(returnFocus = false) {
    setOpen(false);
    setReportOpen(false);
    setConfirmDelete(false);
    setAdminOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector<HTMLElement>("[data-menu-first]")?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(true); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(new URL(copyHref, window.location.origin).toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch { /* clipboard unavailable */ }
  }

  async function doHide() {
    if (!isLoggedIn) { router.push("/login"); return; }
    close();
    hideItem(`comment:${commentId}`);
    await fetch("/api/hidden", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ target_type: "comment", target_id: commentId }),
    }).catch(() => undefined);
  }

  async function submitReport() {
    if (!reason || busy) return;
    if (!isLoggedIn) { router.push("/login"); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ target_id: commentId, target_type: "comment", reason, note }),
      });
      if (res.status === 401) { router.push("/login"); return; }
      if (res.ok) setReported(true);
    } finally { setBusy(false); }
  }

  async function doDelete() {
    setBusy(true);
    try {
      const res = await fetch(`/api/comments/${commentId}`, { method: "DELETE" });
      if (res.ok) { close(); router.refresh(); }
    } finally { setBusy(false); }
  }

  async function doAdminDelete() {
    if (!adminReason.trim() || busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/moderation/delete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ target_type: "comment", target_id: commentId, reason: adminReason.trim() }),
      });
      if (res.ok) { close(); router.refresh(); }
    } finally { setBusy(false); }
  }

  return (
    <div className="relative z-20 shrink-0">
      <button
        ref={buttonRef}
        type="button"
        aria-label="Comment actions"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
        className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-btn text-tx-meta hover:text-tx-primary hover:bg-raised transition-colors duration-state"
      >
        <Icon name="dots" size={17} />
      </button>
      {open && (
        <>
          <button type="button" aria-label="Close menu" className="fixed inset-0 z-10 cursor-default" onClick={() => close()} />
          <div ref={menuRef} role="menu" aria-label="Comment actions" className="absolute right-0 top-full mt-1 z-20 w-[220px] max-w-[80vw] bg-surface border border-line rounded-card p-1.5 flex flex-col">
            {adminOpen ? (
              <div className="px-2 py-1.5">
                <p className="text-[13px] text-tx-body leading-[18px] px-1">Delete this comment as admin? The author gets a notification with your reason.</p>
                <label htmlFor={`c-admin-reason-${commentId}`} className="sr-only">Reason (sent to the author)</label>
                <textarea
                  id={`c-admin-reason-${commentId}`}
                  value={adminReason}
                  onChange={(e) => setAdminReason(e.target.value)}
                  placeholder="Reason (sent to the author)..."
                  rows={3}
                  maxLength={500}
                  className="w-full mt-2 bg-transparent border border-line-input rounded-btn focus:border-accent focus:outline-none py-2 px-2.5 text-[14px] text-tx-primary placeholder:text-tx-meta resize-none min-h-[72px]"
                />
                <div className="flex items-center gap-3 pt-1.5">
                  <button type="button" disabled={!adminReason.trim() || busy} onClick={doAdminDelete} className="text-[14px] font-medium min-h-[44px] px-2 disabled:opacity-50 disabled:pointer-events-none" style={{ color: "var(--badge-error-text)" }}>
                    {busy ? "Deleting..." : "Delete"}
                  </button>
                  <button type="button" onClick={() => setAdminOpen(false)} className="text-[13px] text-tx-meta hover:text-tx-primary min-h-[44px] px-1">Back</button>
                </div>
              </div>
            ) : confirmDelete ? (
              <div className="px-3 py-2.5">
                <p className="text-[14px] text-tx-primary leading-[20px]">Delete this comment? This can&apos;t be undone.</p>
                <div className="flex items-center gap-3 mt-1">
                  <button type="button" disabled={busy} onClick={doDelete} className="text-[14px] font-medium min-h-[44px] px-2" style={{ color: "var(--badge-error-text)" }}>
                    {busy ? "Deleting..." : "Delete"}
                  </button>
                  <button type="button" onClick={() => setConfirmDelete(false)} className="text-[13px] text-tx-meta hover:text-tx-primary min-h-[44px] px-2">Cancel</button>
                </div>
              </div>
            ) : reportOpen ? (
              <div className="px-2 py-1.5">
                {reported ? (
                  <p className="py-2 font-mono text-[12px] text-tx-meta">Reported. An admin will look.</p>
                ) : (
                  <>
                    <div className="flex flex-col divide-y divide-line">
                      {REPORT_REASONS.map((r) => (
                        <button
                          key={r}
                          type="button"
                          aria-pressed={reason === r}
                          onClick={() => setReason(r)}
                          className={`w-full text-left py-2.5 font-mono text-[12px] transition-colors duration-state ${reason === r ? "text-accent" : "text-tx-body hover:text-accent"}`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                    <label htmlFor={`c-report-note-${commentId}`} className="sr-only">Report note (optional)</label>
                    <input
                      id={`c-report-note-${commentId}`}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Add a note (optional)..."
                      className="w-full bg-transparent border-0 border-b border-line-input focus:border-accent focus:outline-none py-2.5 px-0 text-[14px] text-tx-primary placeholder:text-tx-meta"
                    />
                    <div className="flex items-center gap-3 pt-2.5">
                      <button type="button" disabled={!reason || busy} onClick={submitReport} className="bg-accent text-on-accent font-semibold text-[13px] px-3.5 py-2 rounded-btn min-h-[40px] disabled:opacity-50 disabled:pointer-events-none">
                        Submit report
                      </button>
                      <button type="button" onClick={() => setReportOpen(false)} className="text-[13px] text-tx-meta hover:text-tx-primary min-h-[44px] px-1">Back</button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <>
                <button type="button" role="menuitem" data-menu-first onClick={copyLink} className={COMMENT_MENU_ITEM}>
                  <Icon name="share" size={15} /> {copied ? "Link copied" : "Copy link"}
                </button>
                {!isMine && (
                  <>
                    <button type="button" role="menuitem" onClick={doHide} className={COMMENT_MENU_ITEM}>
                      <Icon name="eyeOff" size={15} /> Hide
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => { if (!isLoggedIn) { router.push("/login"); return; } setReportOpen(true); }}
                      className={`${COMMENT_MENU_ITEM} hover:!text-[var(--badge-error-text)]`}
                    >
                      <Icon name="flag" size={15} /> Report
                    </button>
                  </>
                )}
                {isMine && (
                  <>
                    <button type="button" role="menuitem" onClick={() => { close(); onEdit(); }} className={COMMENT_MENU_ITEM}>Edit</button>
                    <button type="button" role="menuitem" onClick={() => setConfirmDelete(true)} className={`${COMMENT_MENU_ITEM} hover:!text-[var(--badge-error-text)]`}>Delete</button>
                  </>
                )}
                {isAdminViewer && !isMine && (
                  <button type="button" role="menuitem" onClick={() => setAdminOpen(true)} className={`${COMMENT_MENU_ITEM} hover:!text-[var(--badge-error-text)]`}>
                    Delete as admin
                  </button>
                )}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export function CommentItem({
  node,
  targetId,
  targetType,
  isSecret,
  isLoggedIn,
  depth,
  fullActions = false,
  viewerIsAdmin = false,
  username = "",
  viewerIsOp = false,
  viewerAlias = "",
}: {
  node: CommentNode;
  targetId: string;
  targetType: "post" | "secret";
  isSecret: boolean;
  isLoggedIn: boolean;
  depth: number;
  fullActions?: boolean;
  viewerIsAdmin?: boolean;
  username?: string;
  viewerIsOp?: boolean;
  /** Viewer's existing alias in this thread (composer preview only). */
  viewerAlias?: string;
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

  const copyHref = targetType === "post" ? `/post/${targetId}/comment/${node.id}` : `/secrets/${targetId}#comment-${node.id}`;

  return (
    <Hideable hideKey={`comment:${node.id}`}>
    <div id={`comment-${node.id}`} className={`scroll-mt-24 ${depth > 0 ? "ml-4 sm:ml-7 pl-4 border-l border-line-input" : ""}`}>
      <div className="flex gap-3 py-3.5">
        {!anonymous && node.authorAvatarUrl !== undefined && node.authorUsername && (
          <Avatar username={node.authorUsername} url={node.authorAvatarUrl} size={32} />
        )}
        {anonymous && <AliasAvatar aliasName={node.aliasName ?? "Anonymous"} colorIndex={node.aliasColorIndex} size={24} withName />}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-tx-meta">
            {anonymous ? (
              <>
                <span className="font-medium text-tx-primary">{node.aliasName ?? "Anonymous"}</span>
                {node.isOp && <Badge variant="collab">OP</Badge>}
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
                {node.isVerified && <VerifiedBadge />}
                <FlairLabel level={node.flairLevel} dept={node.flairDept} />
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
                    className="w-full box-border border border-line-input bg-surface rounded-btn px-3 py-2.5 text-[15px] leading-[23px] text-tx-primary focus:border-accent focus:outline-none resize-none min-h-[100px] sm:min-h-[120px] transition-colors duration-state"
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
              ) : node.deleted ? (
                <p className="text-[15px] leading-[23px] text-tx-meta italic mt-1">[deleted]</p>
              ) : (
                <p className="text-[15px] leading-[23px] text-tx-reading whitespace-pre-wrap mt-1"><MentionText text={node.body} /></p>
              )}
              {!node.deleted && (<div className="flex items-center gap-2 mt-2 flex-wrap">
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
                {fullActions && <ShareButton href={copyHref} />}
                <CommentSaveButton commentId={node.id} initialSaved={node.saved} isLoggedIn={isLoggedIn} withLabel={fullActions} />
                <CommentMenu
                  commentId={node.id}
                  copyHref={copyHref}
                  isMine={node.isMine}
                  isLoggedIn={isLoggedIn}
                  onEdit={() => { setEditing(true); setReplyOpen(false); }}
                  isAdminViewer={viewerIsAdmin}
                />
              </div>)}
              {replyOpen && !node.deleted && (
                <div className="mt-3 max-w-[560px]">
                  <CommentForm
                    targetId={targetId}
                    targetType={targetType}
                    parentId={node.id}
                    isSecret={isSecret}
                    isLoggedIn={isLoggedIn}
                    compact
                    username={username}
                    viewerIsOp={viewerIsOp}
                    viewerAlias={viewerAlias}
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
        <CommentItem key={child.id} node={child} targetId={targetId} targetType={targetType} isSecret={isSecret} isLoggedIn={isLoggedIn} depth={depth + 1} fullActions={fullActions} viewerIsAdmin={viewerIsAdmin} username={username} viewerIsOp={viewerIsOp} viewerAlias={viewerAlias} />
      ))}
    </div>
    </Hideable>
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
  hideHeader = false,
  fullActions = false,
  viewerIsAdmin = false,
  username = "",
  viewerIsOp = false,
  viewerAlias = "",
}: {
  tree: CommentNode[];
  total: number;
  targetId: string;
  targetType: "post" | "secret";
  isSecret?: boolean;
  isLoggedIn: boolean;
  showForm?: boolean;
  hideHeader?: boolean;
  fullActions?: boolean;
  viewerIsAdmin?: boolean;
  username?: string;
  viewerIsOp?: boolean;
  /** Viewer's existing alias in this thread (composer preview only). */
  viewerAlias?: string;
}) {
  return (
    <section id="comments" className="mt-6">
      {!hideHeader && (
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-medium text-tx-primary">
            {total} {total === 1 ? "comment" : "comments"}
          </h2>
        </div>
      )}
      <div className="mt-2 divide-y divide-line">
        {tree.length === 0 && (
          <div className="py-8 flex flex-col items-center gap-3">
            <Ted state={isSecret ? "secret" : "idle"} size={46} />
            <p className="text-center text-tx-meta font-mono text-[12px]">Nothing here yet. Be the first.</p>
          </div>
        )}
        {tree.map((node) => (
          <CommentItem key={node.id} node={node} targetId={targetId} targetType={targetType} isSecret={isSecret} isLoggedIn={isLoggedIn} depth={0} fullActions={fullActions} viewerIsAdmin={viewerIsAdmin} username={username} viewerIsOp={viewerIsOp} viewerAlias={viewerAlias} />
        ))}
      </div>
      {showForm && (
        <div className="mt-5">
          <CommentForm targetId={targetId} targetType={targetType} isSecret={isSecret} isLoggedIn={isLoggedIn} username={username} viewerIsOp={viewerIsOp} viewerAlias={viewerAlias} />
        </div>
      )}
    </section>
  );
}







