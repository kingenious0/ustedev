"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Field, inputCls, Card, PrimaryButton } from "./ui";
import { passwordRules } from "@/lib/validation";
import { LogoMark, LogoMarkSmall } from "./Logo";

export function ChangePasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const rules = passwordRules(next);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (next !== confirm) { setError("New passwords don't match."); return; }
    if (!(rules.length && rules.number && rules.symbol)) { setError("Password needs 8+ characters, 1 number, 1 symbol."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ current_password: current, new_password: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not change your password."); return; }
      setCurrent("");
      setNext("");
      setConfirm("");
      setDone(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="p-4">
      <h2 className="font-semibold text-tx-strong text-[15px] mb-1">Change password</h2>
      <p className="text-[13.5px] text-tx-meta mb-4">You&apos;ll stay signed in on this device. Use the new password next time you sign in.</p>
      <form onSubmit={submit} className="flex flex-col gap-4 max-w-[420px]">
        <Field label="Current password" htmlFor="cp-current">
          <input id="cp-current" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" className={inputCls} required />
        </Field>
        <div>
          <Field label="New password" htmlFor="cp-new">
            <input id="cp-new" type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" placeholder="8+ characters" className={inputCls} required />
          </Field>
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            <span className="font-mono text-[12px]" style={rules.length ? { color: "var(--badge-shipped-text)" } : undefined}>{rules.length ? "✓ " : ""}8+ characters</span>
            <span className="font-mono text-[12px]" style={rules.number ? { color: "var(--badge-shipped-text)" } : undefined}>{rules.number ? "✓ " : ""}one number</span>
            <span className="font-mono text-[12px]" style={rules.symbol ? { color: "var(--badge-shipped-text)" } : undefined}>{rules.symbol ? "✓ " : ""}one symbol</span>
          </div>
        </div>
        <Field label="Confirm new password" htmlFor="cp-confirm">
          <input id="cp-confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" className={inputCls} required />
        </Field>
        {error && (
          <p className="flex items-center gap-2 text-[13px]" style={{ color: "var(--badge-error-text)" }} role="alert">
            <LogoMarkSmall size={18} /> {error}
          </p>
        )}
        {done && (
          <p className="flex items-center gap-2 text-[13px] text-tx-body" role="status">
            <LogoMark height={20} /> Password changed.
          </p>
        )}
        <div>
          <PrimaryButton type="submit" disabled={busy || !current || !next || !confirm}>
            {busy ? "Changing..." : "Change password"}
          </PrimaryButton>
        </div>
      </form>
    </Card>
  );
}

export function NotificationPrefsForm({
  initialNotifySecrets,
  initialNotifyCommunityPosts,
}: {
  initialNotifySecrets: boolean;
  initialNotifyCommunityPosts: boolean;
}) {
  const [notifySecrets, setNotifySecrets] = useState(initialNotifySecrets);
  const [notifyCommunityPosts, setNotifyCommunityPosts] = useState(initialNotifyCommunityPosts);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  async function save(next: { notify_secrets?: boolean; notify_community_posts?: boolean }) {
    const key = Object.keys(next)[0] ?? "prefs";
    setBusyKey(key);
    setMsg("");
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(next),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(data.error || "Could not save notification preferences.");
        // revert
        if (typeof next.notify_secrets === "boolean") setNotifySecrets(!next.notify_secrets);
        if (typeof next.notify_community_posts === "boolean") setNotifyCommunityPosts(!next.notify_community_posts);
        return;
      }
      setMsg("Saved.");
    } catch {
      setMsg("Could not save notification preferences.");
      if (typeof next.notify_secrets === "boolean") setNotifySecrets(!next.notify_secrets);
      if (typeof next.notify_community_posts === "boolean") setNotifyCommunityPosts(!next.notify_community_posts);
    } finally {
      setBusyKey(null);
    }
  }

  const rowCls = "flex items-start justify-between gap-4 py-3 border-b border-line last:border-0";
  return (
    <Card className="p-4">
      <h2 className="font-semibold text-tx-strong text-[15px] mb-1">Notification preferences</h2>
      <p className="text-[13.5px] text-tx-meta mb-3">Choose what you get notified about.</p>

      <div className={rowCls}>
        <div className="min-w-0">
          <p className="text-[14px] text-tx-primary font-medium">New posts in communities you follow</p>
          <p className="text-[12.5px] text-tx-meta mt-0.5">Global default for communities where you turned post alerts on.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={notifyCommunityPosts}
          disabled={busyKey === "notify_community_posts"}
          onClick={() => {
            const next = !notifyCommunityPosts;
            setNotifyCommunityPosts(next);
            void save({ notify_community_posts: next });
          }}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-state ${notifyCommunityPosts ? "bg-accent border-accent" : "bg-canvas border-line-input"} ${busyKey ? "opacity-60" : ""}`}
        >
          <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform duration-state ${notifyCommunityPosts ? "translate-x-[22px]" : "translate-x-[3px]"}`} />
        </button>
      </div>

      <div className={rowCls}>
        <div className="min-w-0">
          <p className="text-[14px] text-tx-primary font-medium">New anonymous posts</p>
          <p className="text-[12.5px] text-tx-meta mt-0.5">Get notified when someone posts anonymously. On by default.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={notifySecrets}
          disabled={busyKey === "notify_secrets"}
          onClick={() => {
            const next = !notifySecrets;
            setNotifySecrets(next);
            void save({ notify_secrets: next });
          }}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-state ${notifySecrets ? "bg-accent border-accent" : "bg-canvas border-line-input"} ${busyKey ? "opacity-60" : ""}`}
        >
          <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform duration-state ${notifySecrets ? "translate-x-[22px]" : "translate-x-[3px]"}`} />
        </button>
      </div>

      {msg && <p className="text-[12.5px] text-tx-meta mt-3" role="status">{msg}</p>}
    </Card>
  );
}

export function DeleteAccountForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function confirmDelete(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/delete-account", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not delete your account."); return; }
      router.push("/signup");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="border rounded-card p-4" style={{ borderColor: "var(--badge-error-border)", background: "var(--surface)" }}>
      <h2 className="font-semibold text-[15px]" style={{ color: "var(--badge-error-text)" }}>Delete account</h2>
      <p className="text-[13.5px] leading-[20px] text-tx-body mt-1 mb-3.5">
        This permanently deletes your account, posts, comments, secrets and votes. This can&apos;t be undone.
      </p>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-[14px] font-medium min-h-[44px] px-1 hover:brightness-110 transition duration-state"
          style={{ color: "var(--badge-error-text)" }}
        >
          Delete my account
        </button>
      ) : (
        <form onSubmit={confirmDelete} className="flex flex-col gap-4 max-w-[420px]">
          <Field label="Enter your password to confirm" htmlFor="del-password" helper="Deleting is permanent. Your username and index number will be freed for reuse.">
            <input id="del-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className={inputCls} required />
          </Field>
          {error && (
            <p className="flex items-center gap-2 text-[13px]" style={{ color: "var(--badge-error-text)" }} role="alert">
              <LogoMarkSmall size={18} /> {error}
            </p>
          )}
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={busy || !password}
              className="font-semibold text-[14px] px-4 py-2 rounded-btn min-h-[44px] border disabled:opacity-50 hover:brightness-110 transition duration-state"
              style={{ color: "var(--badge-error-text)", background: "var(--badge-error-bg)", borderColor: "var(--badge-error-border)" }}
            >
              {busy ? "Deleting..." : "Delete my account forever"}
            </button>
            <button type="button" onClick={() => { setOpen(false); setPassword(""); setError(""); }} className="text-[13.5px] text-tx-meta hover:text-tx-primary min-h-[44px] px-2">
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
