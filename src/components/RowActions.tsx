"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "./icons";
import { AnchoredMenu } from "./AnchoredMenu";
import { hideItem } from "./Hideable";
import { REPORT_REASONS } from "@/lib/validation";

type TargetType = "post" | "secret";

async function toggleSaveRequest(router: ReturnType<typeof useRouter>, targetType: TargetType, targetId: string, setSaved: (v: boolean | ((p: boolean) => boolean)) => void) {
  try {
    const res = await fetch("/api/saves", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ target_type: targetType, target_id: targetId }),
    });
    if (res.status === 401) { router.push("/login"); return; }
    const data = await res.json().catch(() => null);
    if (res.ok && data) setSaved(data.saved);
  } catch { /* keep previous state */ }
}

const itemCls =
  "w-full text-left px-3 py-2.5 rounded-btn text-[14px] text-tx-body hover:bg-raised hover:text-tx-primary transition-colors duration-state min-h-[40px] inline-flex items-center gap-2";

export function RowMenu({
  targetType,
  targetId,
  targetHref,
  isAuthor,
  isLoggedIn,
  initialSaved,
  canEdit = false,
  isAdminViewer = false,
  canModerate = false,
  canPin = false,
  initialPinned = false,
  initialBody = "",
}: {
  targetType: TargetType;
  targetId: string;
  targetHref: string;
  isAuthor: boolean;
  isLoggedIn: boolean;
  initialSaved: boolean;
  canEdit?: boolean;
  /** Viewer is a platform admin/founder: show "Delete as admin" (reason required, author notified). */
  isAdminViewer?: boolean;
  /** Viewer moderates this post's community (creator or community admin): same delete power, scoped. */
  canModerate?: boolean;
  /** Viewer may pin/unpin this post. */
  canPin?: boolean;
  initialPinned?: boolean;
  /** Current body text for the inline secret editor. */
  initialBody?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(initialSaved);
  const [copied, setCopied] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [reported, setReported] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminReason, setAdminReason] = useState("");
  const [confirmEmpty, setConfirmEmpty] = useState(false);
  const [adminError, setAdminError] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [editBody, setEditBody] = useState(initialBody);
  const [pinned, setPinned] = useState(initialPinned);
  const [busy, setBusy] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  function close(returnFocus = false) {
    setOpen(false);
    setReportOpen(false);
    setConfirmDelete(false);
    setAdminOpen(false);
    setEditOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }

  // Focus management + Escape are handled by AnchoredMenu.

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(new URL(targetHref, window.location.origin).toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch { /* clipboard unavailable */ }
  }

  async function doHide() {
    if (!isLoggedIn) { router.push("/login"); return; }
    close();
    hideItem(`${targetType}:${targetId}`); // instant local hide
    try {
      const res = await fetch("/api/hidden", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ target_type: targetType, target_id: targetId }),
      });
      if (res.status === 401) router.push("/login");
    } catch { /* local hide still applies on this device */ }
  }

  async function submitReport() {
    if (!reason || busy) return;
    if (!isLoggedIn) { router.push("/login"); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ target_id: targetId, target_type: targetType, reason, note }),
      });
      if (res.status === 401) { router.push("/login"); return; }
      if (res.ok) setReported(true);
    } finally {
      setBusy(false);
    }
  }

  async function doAdminDelete() {
    if (busy) return;
    setAdminError("");
    // Empty reason is accepted by the API only for bot-authored content.
    if (!adminReason.trim() && !confirmEmpty) { setConfirmEmpty(true); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/moderation/delete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ target_type: targetType, target_id: targetId, reason: adminReason.trim() }),
      });
      if (res.ok) {
        hideItem(`${targetType}:${targetId}`);
        close();
        router.refresh();
        if (window.location.pathname === targetHref) router.push("/");
      } else {
        const data = await res.json().catch(() => ({}));
        setAdminError(String((data as { error?: string }).error || `Couldn't delete (${res.status}).`));
      }
    } finally {
      setBusy(false);
    }
  }

  async function doSecretEdit() {
    if (!editBody.trim() || busy) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/secrets/${targetId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ body: editBody.trim() }),
      });
      if (res.ok) {
        close();
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function togglePin() {
    if (busy) return;
    const next = !pinned;
    setPinned(next);
    setBusy(true);
    try {
      const res = await fetch(`/api/posts/${targetId}/pin`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ pinned: next }),
      });
      if (!res.ok) { setPinned(!next); return; }
      close();
      router.refresh();
    } catch {
      setPinned(!next);
    } finally {
      setBusy(false);
    }
  }

  async function doDelete() {
    setBusy(true);
    try {
      const res = await fetch(`/api/${targetType === "post" ? "posts" : "secrets"}/${targetId}`, { method: "DELETE" });
      if (res.ok) {
        hideItem(`${targetType}:${targetId}`);
        close();
        router.refresh();
        if (targetType === "post" && window.location.pathname === targetHref) router.push("/");
        if (targetType === "secret" && window.location.pathname === targetHref) router.push("/secrets");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative z-20 shrink-0">
      <button
        ref={buttonRef}
        type="button"
        aria-label="More actions"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
        className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mr-2 rounded-btn text-tx-meta hover:text-tx-primary hover:bg-raised transition-colors duration-state"
      >
        <Icon name="dots" size={18} />
      </button>

      <AnchoredMenu open={open} anchorRef={buttonRef} onClose={() => close(true)} label="Post actions">
            {adminOpen ? (
              <div className="px-2 py-1.5">
                <p className="text-[13px] text-tx-body leading-[18px] px-1">
                  {adminReason.trim()
                    ? `Delete this ${targetType === "secret" ? "secret" : "post"} as admin? The author gets a notification with your reason.`
                    : confirmEmpty
                      ? "Delete without a reason? This only goes through for bot-posted content."
                      : "Delete as admin. Leave the reason empty only for bot content."}
                </p>
                <label htmlFor={`row-admin-reason-${targetId}`} className="sr-only">Reason (sent to the author)</label>
                <textarea
                  id={`row-admin-reason-${targetId}`}
                  value={adminReason}
                  onChange={(e) => setAdminReason(e.target.value)}
                  placeholder="Reason (sent to the author)..."
                  rows={3}
                  maxLength={500}
                  className="w-full mt-2 bg-transparent border border-line-input rounded-btn focus:border-accent focus:outline-none py-2 px-2.5 text-[14px] text-tx-primary placeholder:text-tx-meta resize-none min-h-[72px]"
                />
                <div className="flex items-center gap-3 pt-1.5">
                  <button type="button" disabled={busy} onClick={doAdminDelete} className="text-[14px] font-medium min-h-[44px] px-2 disabled:opacity-50 disabled:pointer-events-none" style={{ color: "var(--badge-error-text)" }}>
                    {busy ? "Deleting..." : !adminReason.trim() ? (confirmEmpty ? "Confirm delete" : "Delete") : "Delete"}
                  </button>
                  <button type="button" onClick={() => setAdminOpen(false)} className="text-[13px] text-tx-meta hover:text-tx-primary min-h-[44px] px-1">Back</button>
                </div>
                {adminError && <p className="text-[12.5px] leading-[18px] px-1" style={{ color: "var(--badge-error-text)" }} role="alert">{adminError}</p>}
              </div>
            ) : editOpen && targetType === "secret" ? (
              <div className="px-2 py-1.5">
                <label htmlFor={`row-secret-edit-${targetId}`} className="sr-only">Edit secret</label>
                <textarea
                  id={`row-secret-edit-${targetId}`}
                  value={editBody}
                  onChange={(e) => setEditBody(e.target.value)}
                  rows={4}
                  maxLength={4000}
                  className="w-full bg-transparent border border-line-input rounded-btn focus:border-accent focus:outline-none py-2 px-2.5 text-[14px] text-tx-primary placeholder:text-tx-meta resize-none min-h-[96px]"
                />
                <div className="flex items-center gap-3 pt-1.5">
                  <button type="button" disabled={!editBody.trim() || busy} onClick={doSecretEdit} className="bg-accent text-on-accent font-semibold text-[13px] px-3.5 py-2 rounded-btn min-h-[40px] disabled:opacity-50 disabled:pointer-events-none">
                    {busy ? "Saving..." : "Save"}
                  </button>
                  <button type="button" onClick={() => setEditOpen(false)} className="text-[13px] text-tx-meta hover:text-tx-primary min-h-[44px] px-1">Cancel</button>
                </div>
              </div>
            ) : confirmDelete ? (
              <div className="px-3 py-2.5">
                <p className="text-[14px] text-tx-primary leading-[20px]">Delete this {targetType === "secret" ? "secret" : "post"}? It will be removed for everyone.</p>
                <div className="flex items-center gap-3 mt-3">
                  <button type="button" disabled={busy} onClick={doDelete} className="text-[14px] font-medium min-h-[44px] px-2" style={{ color: "var(--badge-error-text)" }}>
                    {busy ? "Deleting..." : "Delete"}
                  </button>
                  <button type="button" onClick={() => setConfirmDelete(false)} className="text-[14px] text-tx-meta hover:text-tx-primary min-h-[44px] px-2">Cancel</button>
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
                    <label htmlFor={`row-report-note-${targetId}`} className="sr-only">Report note (optional)</label>
                    <input
                      id={`row-report-note-${targetId}`}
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
                <button
                  type="button"
                  role="menuitemcheckbox"
                  data-menu-first
                  aria-checked={saved}
                  onClick={() => {
                    if (!isLoggedIn) { router.push("/login"); return; }
                    toggleSaveRequest(router, targetType, targetId, setSaved);
                  }}
                  className={itemCls}
                >
                  <span className={saved ? "[&_path]:fill-current text-accent" : ""}><Icon name="bookmark" size={15} /></span>
                  {saved ? "Unsave" : "Save"}
                </button>
                <button type="button" role="menuitem" onClick={copyLink} className={itemCls}>
                  <Icon name="share" size={15} /> {copied ? "Link copied" : "Copy link"}
                </button>
                <button type="button" role="menuitem" onClick={doHide} className={itemCls}>
                  <Icon name="eyeOff" size={15} /> Hide
                </button>
                {!isAuthor && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      if (!isLoggedIn) { router.push("/login"); return; }
                      setReportOpen(true);
                    }}
                    className={`${itemCls} hover:!text-[var(--badge-error-text)]`}
                  >
                    <Icon name="flag" size={15} /> Report
                  </button>
                )}
                {isAuthor && canEdit && (
                  <>
                    <div className="border-t border-line my-1" />
                    <Link href={`/submit?edit=${targetId}`} role="menuitem" className={itemCls} onClick={() => setOpen(false)}>
                      Edit
                    </Link>
                  </>
                )}
                {isAuthor && targetType === "secret" && (
                  <button type="button" role="menuitem" onClick={() => setEditOpen(true)} className={itemCls}>
                    Edit
                  </button>
                )}
                {canPin && targetType === "post" && (
                  <button type="button" role="menuitemcheckbox" aria-checked={pinned} onClick={togglePin} disabled={busy} className={itemCls}>
                    <Icon name="pin" size={15} className={pinned ? "text-accent" : ""} /> {pinned ? "Unpin post" : "Pin post"}
                  </button>
                )}
                {(isAdminViewer || canModerate) && !isAuthor && (
                  <>
                    <div className="border-t border-line my-1" />
                    <button type="button" role="menuitem" onClick={() => setAdminOpen(true)} className={`${itemCls} hover:!text-[var(--badge-error-text)]`}>
                      Delete as admin
                    </button>
                  </>
                )}
                {isAuthor && (
                  <button type="button" role="menuitem" onClick={() => setConfirmDelete(true)} className={`${itemCls} hover:!text-[var(--badge-error-text)]`}>
                    Delete
                  </button>
                )}
              </>
            )}
      </AnchoredMenu>
    </div>
  );
}
