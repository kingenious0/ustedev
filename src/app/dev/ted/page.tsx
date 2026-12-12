import { Ted, type TedState } from "@/components/Ted";
import { Card } from "@/components/ui";

export const dynamic = "force-dynamic";

const STATES: { state: TedState; label: string; moment: string }[] = [
  { state: "idle", label: "idle", moment: "logo, welcome, profile, empty states with a call to action" },
  { state: "loading", label: "loading", moment: "page/feed loading, uploads in progress" },
  { state: "shipped", label: "shipped", moment: "after posting/publishing, shipped badge hover" },
  { state: "error", label: "error", moment: "404, 500, failed post or upload" },
  { state: "thinking", label: "thinking", moment: "search while results load, no-results state" },
  { state: "secret", label: "secret", moment: "Secrets header + empty state, anonymous compose box" },
];

export default function DevTedPage() {
  return (
    <div>
      <h1 className="text-page-title text-tx-strong">Ted — all states</h1>
      <p className="text-[14.5px] text-tx-body mt-1 mb-6">
        One animated component, six moments. Hover a Ted (pointer device) to see the tilt. Reduced-motion settings disable all animation and show the static frame.
      </p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {STATES.map(({ state, label, moment }) => (
          <Card key={state} className="p-5 flex flex-col items-center text-center gap-3">
            <Ted state={state} size={160} />
            <div>
              <p className="font-mono text-[12px] text-tx-primary">{label}</p>
              <p className="text-[13px] text-tx-meta mt-1 leading-[19px]">{moment}</p>
            </div>
          </Card>
        ))}
      </div>

      <h2 className="text-[17px] font-semibold text-tx-strong mt-8 mb-3">Sizes</h2>
      <Card className="p-5 flex items-end gap-8 flex-wrap">
        {[24, 40, 58, 96, 120].map((s) => (
          <div key={s} className="flex flex-col items-center gap-2">
            <Ted state="idle" size={s} />
            <span className="font-mono text-[12px] text-tx-meta">{s}px</span>
          </div>
        ))}
      </Card>

      <h2 className="text-[17px] font-semibold text-tx-strong mt-8 mb-3">Shipped badge (hover to animate)</h2>
      <Card className="p-5 flex items-center gap-3 flex-wrap">
        <span className="ted-badge inline-flex items-center gap-1.5 font-mono text-[12px] font-medium px-2 py-[2px] rounded-badge border" style={{ color: "var(--badge-shipped-text)", background: "var(--badge-shipped-bg)", borderColor: "var(--badge-shipped-border)" }}>
          <Ted state="shipped" size={18} /> shipped
        </span>
        <span className="text-[13px] text-tx-meta">Ted rests until you hover the badge.</span>
      </Card>
    </div>
  );
}
