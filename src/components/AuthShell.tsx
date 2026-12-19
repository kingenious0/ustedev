import Link from "next/link";
import type { ReactNode } from "react";


const POINTS = [
  "Post anonymously by default — your name stays yours.",
  "Ask the campus anything: questions, polls, gist.",
  "Show what you build: projects carry your name.",
];

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid md:grid-cols-2 min-h-screen bg-canvas">
      <section className="hidden md:flex flex-col justify-between p-12 border-r border-line bg-inset" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-wordmark-dark.svg" alt="UsteDev" style={{ height: 46, width: "auto" }} />
        <div>
          {/* Tagline lockup: only on roomy surfaces (auth pages), never the header. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-lockup-tagline-dark.svg" alt="UsteDev — Say it. No name attached." style={{ width: "100%", maxWidth: 420, height: "auto" }} />
          <ul className="mt-7 flex flex-col gap-3.5 text-[15.5px] leading-[24px] text-tx-body max-w-[420px]">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-accent shrink-0 mt-[9px]" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-[13px] text-tx-meta">The USTED campus feed · built by USTED students</p>
      </section>

      <section className="flex flex-col justify-center px-6 py-10 sm:px-12">
        <div className="max-w-[380px] w-full mx-auto">
          <Link href="/" className="inline-flex items-center gap-1.5 text-[13.5px] text-tx-meta hover:text-tx-primary transition-colors duration-state min-h-[44px]">
            ← Back to feed
          </Link>
          {children}
        </div>
      </section>
    </div>
  );
}

const authProviderBtnCls =
  "w-full inline-flex items-center justify-center gap-2.5 bg-raised border border-line-emphasis text-tx-strong font-semibold text-[15px] px-4 py-3 rounded-btn min-h-[48px] hover:bg-segment-active transition-colors duration-state";

/** "Continue with Google" — goes through Appwrite OAuth (see /api/auth/oauth/google). */
export function GoogleAuthButton({ label = "Continue with Google", href = "/api/auth/oauth/google" }: { label?: string; href?: string }) {
  return (
    <a href={href} className={authProviderBtnCls}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="shrink-0">
        <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" />
      </svg>
      {label}
    </a>
  );
}

/** "Continue with GitHub" — goes through Appwrite OAuth (see /api/auth/oauth/github). */
export function GithubAuthButton({ label = "Continue with GitHub", href = "/api/auth/oauth/github" }: { label?: string; href?: string }) {
  return (
    <a
      href={href}
      className={authProviderBtnCls}
    >
      <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className="shrink-0">
        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
      </svg>
      {label}
    </a>
  );
}

export const authLabelCls = "block text-[13px] font-medium text-tx-primary mb-1.5";
export const authInputCls =
  "w-full min-h-[44px] box-border border border-line-input bg-canvas rounded-btn px-3.5 text-[15px] leading-[22px] text-tx-primary placeholder:text-tx-meta focus:border-accent focus:outline-none transition-colors duration-state";
export const authHelperCls = "text-[12.5px] leading-[18px] text-tx-meta mt-1.5";
