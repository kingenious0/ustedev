import Link from "next/link";
import type { ReactNode } from "react";

const POINTS = [
  "Post projects and get real feedback from people who use them.",
  "Find collaborators for the thing you can't build alone.",
  "Say the honest thing in Secrets, anonymously.",
];

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid md:grid-cols-2 min-h-screen bg-canvas">
      <section className="hidden md:flex flex-col justify-between p-12 border-r border-line bg-inset" aria-hidden="true">
        <div className="flex items-center gap-[9px]">
          <span className="w-5 h-5 rounded-[5px] bg-accent inline-block" />
          <span className="font-semibold text-[17px] tracking-[-0.02em] text-tx-strong">ustedev</span>
        </div>
        <div>
          <p className="text-[34px] leading-[41px] font-semibold tracking-[-0.025em] text-tx-strong max-w-[420px]">
            The place campus devs show their work.
          </p>
          <ul className="mt-7 flex flex-col gap-3.5 text-[15.5px] leading-[24px] text-tx-body max-w-[420px]">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-accent shrink-0 mt-[9px]" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-[13px] text-tx-meta">for campus devs, by campus devs</p>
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

export const authLabelCls = "block text-[13px] font-medium text-tx-primary mb-1.5";
export const authInputCls =
  "w-full min-h-[44px] box-border border border-line-input bg-canvas rounded-btn px-3.5 text-[15px] leading-[22px] text-tx-primary placeholder:text-tx-meta focus:border-accent focus:outline-none transition-colors duration-state";
export const authHelperCls = "text-[12.5px] leading-[18px] text-tx-meta mt-1.5";
