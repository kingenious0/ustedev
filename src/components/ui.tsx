import type { ReactNode } from "react";
import { Ted, type TedVariant } from "./Ted";
import { LogoMarkSmall } from "./Logo";

export type BadgeVariant = "shipped" | "collab" | "secret" | "info" | "error" | "neutral";

const BADGE_STYLES: Record<BadgeVariant, { color: string; background: string; borderColor: string }> = {
  shipped: { color: "var(--badge-shipped-text)", background: "var(--badge-shipped-bg)", borderColor: "var(--badge-shipped-border)" },
  collab: { color: "var(--badge-collab-text)", background: "var(--badge-collab-bg)", borderColor: "var(--badge-collab-border)" },
  secret: { color: "var(--badge-secret-text)", background: "var(--badge-secret-bg)", borderColor: "var(--badge-secret-border)" },
  info: { color: "var(--badge-info-text)", background: "var(--badge-info-bg)", borderColor: "var(--badge-info-border)" },
  error: { color: "var(--badge-error-text)", background: "var(--badge-error-bg)", borderColor: "var(--badge-error-border)" },
  neutral: { color: "var(--text-primary)", background: "var(--raised)", borderColor: "var(--border-emphasis)" },
};

export function Badge({ variant = "neutral", children, className = "" }: { variant?: BadgeVariant; children: ReactNode; className?: string }) {
  const s = BADGE_STYLES[variant];
  return (
    <span
      className={`inline-flex items-center font-mono text-[12px] font-medium leading-[18px] px-2 py-[2px] rounded-badge border whitespace-nowrap ${className}`}
      style={{ color: s.color, background: s.background, borderColor: s.borderColor }}
    >
      {children}
    </span>
  );
}

/** Role badge next to a username. FOUNDER gets the flat logo mark (16px); ADMIN is text-only. */
export function RoleBadge({ isFounder, isAdmin }: { isFounder?: boolean | null; isAdmin?: boolean | null }) {
  if (isFounder) {
    return (
      <span
        className="inline-flex items-center h-6 whitespace-nowrap shrink-0 rounded-[6px] border font-mono text-[12px] font-semibold uppercase"
        style={{
          padding: "0 9px 0 6px",
          gap: 6,
          letterSpacing: ".06em",
          color: "var(--badge-collab-text)",
          background: "var(--badge-collab-bg)",
          borderColor: "var(--badge-collab-border)",
        }}
      >
        <LogoMarkSmall size={16} /> Founder
      </span>
    );
  }
  if (isAdmin) {
    return (
      <span
        className="inline-flex items-center h-6 whitespace-nowrap shrink-0 rounded-[6px] border font-mono text-[12px] font-semibold uppercase"
        style={{
          padding: "0 9px",
          letterSpacing: ".06em",
          color: "var(--badge-info-text)",
          background: "var(--badge-info-bg)",
          borderColor: "var(--badge-info-border)",
        }}
      >
        Admin
      </span>
    );
  }
  return null;
}

/** Gold starburst + check (inline SVG, Twitter/X gold aesthetic). Format-verified USTED students only; render via `{user.is_usted_verified && <VerifiedBadge />}`. */
export function VerifiedBadge({ className = "" }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="Verified USTED student"
      title="Verified USTED student"
      className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${className}`}
      style={{ color: "#f0b429" }}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
        <polygon
          fill="#f0b429"
          points="12,1.5 14.1,4.1 17.3,2.9 17.8,6.2 21.1,6.8 19.9,9.9 22.5,12 19.9,14.1 21.1,17.3 17.8,17.8 17.3,21.1 14.1,19.9 12,22.5 9.9,19.9 6.8,21.1 6.2,17.8 2.9,17.3 4.1,14.1 1.5,12 4.1,9.9 2.9,6.8 6.2,6.2 6.8,2.9 9.9,4.1"
        />
        <path d="M8.8 12.3l2.2 2.2 4.4-4.8" fill="none" stroke="#0c0c0d" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="font-mono font-medium" style={{ fontSize: 11, lineHeight: 1 }}>Verified</span>
    </span>
  );
}

/** Small loading spinner (respects prefers-reduced-motion via the global CSS rule). */
export function Spinner({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={`animate-spin shrink-0 ${className}`}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Campus flair label ("L300 · CS"). Muted mono text — context, not a badge. Renders nothing when both parts are empty. */
export function flairLabel(level?: string | null, dept?: string | null): string | null {
  const parts = [level?.trim(), dept?.trim()].filter(Boolean);
  return parts.length ? parts.join(" · ") : null;
}

export function FlairLabel({ level, dept, className = "" }: { level?: string | null; dept?: string | null; className?: string }) {
  const label = flairLabel(level, dept);
  if (!label) return null;
  return (
    <span className={`font-mono text-[11px] leading-[16px] text-tx-meta whitespace-nowrap shrink-0 ${className}`}>
      {label}
    </span>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center font-mono text-[12px] leading-[18px] text-tx-body px-2 py-[2px] rounded-badge" style={{ background: "var(--tag-bg)" }}>
      {children}
    </span>
  );
}

export function PrimaryButton({ children, className = "", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center gap-2 bg-accent text-on-accent font-semibold text-[14px] leading-[20px] px-4 py-2 rounded-btn min-h-[44px] transition-colors duration-state hover:brightness-110 disabled:opacity-50 disabled:pointer-events-none ${className}`}
    >
      {children}
    </button>
  );
}

export function chipLinkCls(active: boolean, extra = ""): string {
  return `inline-flex items-center justify-center gap-1.5 px-3 py-[5px] rounded-btn border text-[13.5px] leading-[20px] min-h-[36px] transition-colors duration-state ${
    active ? "text-tx-strong" : "text-tx-body hover:text-tx-primary"
  } ${extra}`;
}
export function chipStyle(active: boolean): React.CSSProperties {
  return active
    ? { background: "var(--segment-active)", borderColor: "var(--border-emphasis)" }
    : { borderColor: "var(--border-input)", background: "var(--canvas)" };
}

export function ChipButton({
  active = false,
  children,
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button {...rest} aria-pressed={active} className={chipLinkCls(active, className)} style={chipStyle(active)}>
      {children}
    </button>
  );
}

export function Field({
  label,
  htmlFor,
  helper,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  helper?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-[13px] font-medium text-tx-primary mb-1.5">
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-[12.5px] leading-[18px] mt-1.5" style={{ color: "var(--badge-error-text)" }}>{error}</p>
      ) : helper ? (
        <p className="text-[12.5px] leading-[18px] text-tx-meta mt-1.5">{helper}</p>
      ) : null}
    </div>
  );
}

export const inputCls =
  "w-full min-h-[44px] box-border border border-line-input bg-canvas rounded-btn px-3.5 text-[15px] leading-[22px] text-tx-primary placeholder:text-tx-meta focus:border-accent focus:outline-none transition-colors duration-state";
export const textareaCls =
  "w-full box-border border border-line-input bg-canvas rounded-btn px-3.5 py-3 text-[15px] leading-[23px] text-tx-primary placeholder:text-tx-meta focus:border-accent focus:outline-none transition-colors duration-state resize-none";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`bg-surface border border-line rounded-card ${className}`}>{children}</div>;
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`bg-raised rounded-btn animate-pulse motion-reduce:animate-none ${className}`} />;
}

export function EmptyState({
  title,
  body,
  action,
  mascot,
}: {
  title: string;
  body?: string;
  action?: ReactNode;
  mascot?: TedVariant | false;
}) {
  const variant: TedVariant = mascot === false ? "idle" : mascot ?? "idle";
  return (
    <div className="mx-auto max-w-[420px] text-center py-16 px-6">
      {mascot !== false && (
        <div className="flex justify-center mb-4">
          <Ted state={variant} size={58} />
        </div>
      )}
      <h1 className="text-[21px] font-semibold text-tx-strong tracking-[-0.01em]">{title}</h1>
      {body && <p className="text-[14px] leading-[21px] text-tx-meta mt-2">{body}</p>}
      {action && <div className="mt-5 flex justify-center gap-3">{action}</div>}
    </div>
  );
}
