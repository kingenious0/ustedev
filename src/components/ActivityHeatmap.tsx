import type { CSSProperties } from "react";

const DAY_MS = 86400000;
const WEEKS = 18;

/** 5-level amber scale from the accent token (0 = empty). */
function levelStyle(count: number): CSSProperties {
  if (count <= 0) return { background: "var(--raised)" };
  const pct = count === 1 ? 30 : count <= 3 ? 50 : count <= 6 ? 72 : 100;
  return { background: `color-mix(in srgb, var(--accent) ${pct}%, var(--surface))` };
}

/**
 * 18-week contribution graph from real post/comment timestamps.
 * Columns are weeks (Sun→Sat), aligned so the last column is the current week.
 */
export function ActivityHeatmap({ timestamps }: { timestamps: string[] }) {
  const byDay = new Map<string, number>();
  for (const ts of timestamps) {
    const key = ts.slice(0, 10);
    byDay.set(key, (byDay.get(key) ?? 0) + 1);
  }
  const total = timestamps.length;

  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const dow = new Date(todayUtc).getUTCDay();
  const end = todayUtc + (6 - dow) * DAY_MS; // Saturday of the current week
  const start = end - (WEEKS * 7 - 1) * DAY_MS;
  const cells: { key: string; count: number; future: boolean }[] = [];
  for (let t = start; t <= end; t += DAY_MS) {
    const key = new Date(t).toISOString().slice(0, 10);
    cells.push({ key, count: byDay.get(key) ?? 0, future: t > todayUtc });
  }

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <h2 className="text-[14px] font-semibold text-tx-strong">Activity</h2>
        <span className="font-mono text-[11px] text-tx-meta tabular-nums">
          Last {WEEKS} weeks · {total.toLocaleString("en-US")} contribution{total === 1 ? "" : "s"}
        </span>
      </div>
      <div className="overflow-x-auto pb-1">
        <div
          className="grid grid-flow-col grid-rows-7 gap-1 w-max"
          role="img"
          aria-label={`Contribution heatmap for the last ${WEEKS} weeks, ${total} contributions`}
        >
          {cells.map((c) => (
            <span
              key={c.key}
              title={c.future ? undefined : `${c.key}: ${c.count} contribution${c.count === 1 ? "" : "s"}`}
              className="w-3.5 h-3.5 rounded-[3px]"
              style={c.future ? { background: "transparent" } : levelStyle(c.count)}
            />
          ))}
        </div>
      </div>
      <div className="flex items-center justify-end gap-1.5 mt-2 font-mono text-[10.5px] text-tx-meta">
        Less
        {[0, 1, 2, 4, 8].map((n) => (
          <span key={n} className="w-3 h-3 rounded-[3px]" style={levelStyle(n)} />
        ))}
        More
      </div>
    </div>
  );
}
