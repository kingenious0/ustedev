/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { tables } from "@/server/appwrite";
import { getUsersByIds } from "@/server/repos";
import { personaForUsername } from "@/lib/bot-personas";
import { BotRosterToggle } from "@/components/BotRosterToggle";
import { AliasNamesAdmin } from "@/components/AliasNamesAdmin";
import { Badge, Card, RoleBadge } from "@/components/ui";
import { Avatar } from "@/components/Avatar";
import { Ted } from "@/components/Ted";
import { Icon } from "@/components/icons";
import { timeAgo } from "@/lib/format";
import type { Posts, Secrets, Comments, Users } from "@/server/generated/appwrite/types";

export const dynamic = "force-dynamic";

const DAY = 24 * 3600 * 1000;

function daysAgoIso(n: number): string {
  return new Date(Date.now() - n * DAY).toISOString();
}
function dayKey(iso: string): string {
  return iso.slice(0, 10);
}
function lastNDays(n: number): string[] {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) out.push(dayKey(new Date(Date.now() - i * DAY).toISOString()));
  return out;
}
function pctChange(cur: number, prev: number): { text: string; dir: "up" | "down" | "flat" } {
  if (prev === 0) return cur > 0 ? { text: "new", dir: "up" } : { text: "—", dir: "flat" };
  const v = Math.round(((cur - prev) / prev) * 100);
  if (v > 0) return { text: `+${v}%`, dir: "up" };
  if (v < 0) return { text: `${v}%`, dir: "down" };
  return { text: "0%", dir: "flat" };
}

function Trend({ cur, prev }: { cur: number; prev: number }) {
  const t = pctChange(cur, prev);
  const color = t.dir === "up" ? "var(--badge-shipped-text)" : t.dir === "down" ? "var(--badge-error-text)" : "var(--text-meta)";
  const arrow = t.dir === "up" ? "▲" : t.dir === "down" ? "▼" : "—";
  return (
    <span className="font-mono text-[12px] leading-[16px]" style={{ color }} aria-label={`trend ${t.text} versus previous period`}>
      {arrow} {t.text}
      <span className="text-tx-meta"> vs prev week</span>
    </span>
  );
}

function StatCard({
  label,
  value,
  cur,
  prev,
  hint,
}: {
  label: string;
  value: number;
  cur: number;
  prev: number;
  hint: string;
}) {
  return (
    <Card className="p-5">
      <p className="font-mono text-[12px] tracking-wide text-tx-meta">{label}</p>
      <p className="font-mono text-[34px] leading-[40px] font-medium text-tx-strong mt-1.5">{value.toLocaleString("en-US")}</p>
      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
        <Trend cur={cur} prev={prev} />
      </div>
      <p className="text-[12.5px] text-tx-meta mt-1">{hint}</p>
    </Card>
  );
}

function GrowthChart({ days, signups, posts }: { days: string[]; signups: number[]; posts: number[] }) {
  const W = 720;
  const H = 220;
  const PAD_L = 36;
  const PAD_R = 12;
  const PAD_T = 14;
  const PAD_B = 26;
  const max = Math.max(1, ...signups, ...posts);
  const niceMax = Math.ceil(max * 1.15);
  const x = (i: number) => PAD_L + (i * (W - PAD_L - PAD_R)) / (days.length - 1);
  const y = (v: number) => PAD_T + (1 - v / niceMax) * (H - PAD_T - PAD_B);
  const line = (vals: number[]) => vals.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const gridVals = [0, 0.5, 1].map((f) => Math.round(niceMax * f));

  return (
    <div>
      <div className="flex items-center gap-5 mb-3 flex-wrap">
        <span className="inline-flex items-center gap-2 text-[13px] text-tx-body">
          <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-accent inline-block" /> Signups
        </span>
        <span className="inline-flex items-center gap-2 text-[13px] text-tx-body">
          <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: "var(--text-primary)" }} /> Posts
        </span>
        <span className="ml-auto font-mono text-[12px] text-tx-meta">last 30 days</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Signups and posts over the last 30 days">
        {gridVals.map((v) => (
          <g key={v}>
            <line x1={PAD_L} x2={W - PAD_R} y1={y(v)} y2={y(v)} stroke="var(--border)" strokeWidth={1} />
            <text x={PAD_L - 8} y={y(v) + 4} textAnchor="end" fontSize={11} fill="var(--text-meta)" fontFamily="var(--font-geist-mono), monospace">{v}</text>
          </g>
        ))}
        <line x1={PAD_L} x2={PAD_L} y1={PAD_T} y2={H - PAD_B} stroke="var(--border)" strokeWidth={1} />
        <line x1={PAD_L} x2={W - PAD_R} y1={H - PAD_B} y2={H - PAD_B} stroke="var(--border)" strokeWidth={1} />
        {days.map((d, i) => (i % 7 === 0 || i === days.length - 1) && (
          <text key={d} x={x(i)} y={H - 8} textAnchor="middle" fontSize={11} fill="var(--text-meta)" fontFamily="var(--font-geist-mono), monospace">
            {new Date(d + "T00:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}
          </text>
        ))}
        <path d={line(posts)} fill="none" stroke="var(--text-primary)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <path d={line(signups)} fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export const metadata = { title: "Founder Analytics" };

export default async function FounderAnalyticsPage() {
  const viewer = await getCurrentUser();
  if (!viewer?.is_founder) notFound();

  const since30 = daysAgoIso(30);
  const since14 = daysAgoIso(14);
  const since7 = daysAgoIso(7);
  const since14Ago = daysAgoIso(14);
  const startOfToday = new Date();
  startOfToday.setUTCHours(0, 0, 0, 0);
  const todayIso = startOfToday.toISOString();

  const recent = (table: any, since: string, limit = 1000) =>
    table.list({ queries: (q: any) => [q.greaterThan("$createdAt", since), q.orderAsc("$createdAt"), q.limit(limit)] });

  const aliasRes = await tables.aliasNames.list({ queries: (q: any) => [q.orderAsc("name"), q.limit(500)] }).catch(() => ({ rows: [] as any[] }));
  const aliasNames = (aliasRes.rows as any[]).map((r) => ({ name: String(r.name), isActive: !!r.is_active }));

  const [usersTotalRes, postsTotalRes, secretsTotalRes, users30, posts30, secrets30, comments14, votes14, projectsAll] = await Promise.all([
    tables.users.list({ queries: (q: any) => [q.limit(1)] }),
    tables.posts.list({ queries: (q: any) => [q.equal("is_removed", false), q.limit(1)] }),
    tables.secrets.list({ queries: (q: any) => [q.equal("is_removed", false), q.limit(1)] }),
    recent(tables.users, since30),
    recent(tables.posts, since30),
    recent(tables.secrets, since30),
    recent(tables.comments, since14),
    recent(tables.votes, since14),
    tables.posts.list({ queries: (q: any) => [q.equal("type", "project"), q.equal("is_removed", false), q.orderDesc("upvotes"), q.limit(100)] }),
  ]);

  const totalUsers = usersTotalRes.total;
  const totalPosts = postsTotalRes.total;
  const totalSecrets = secretsTotalRes.total;

  const botLogsRes = await tables.botLogs.list({ queries: (q: any) => [q.orderDesc("$createdAt"), q.limit(10)] }).catch(() => ({ rows: [] as any[] }));
  const botLogUsers = await getUsersByIds(botLogsRes.rows.map((l: any) => l.bot_user_id ?? ""));
  const allUsersRes = await tables.users.list({ queries: (q: any) => [q.orderDesc("$createdAt"), q.limit(500)] }).catch(() => ({ rows: [] as any[] }));
  const realUsers = allUsersRes.rows.filter((u: any) => !u.is_bot);
  const botUsers = allUsersRes.rows.filter((u: any) => !!u.is_bot);
  const rosterLogsRes = await tables.botLogs.list({ queries: (q: any) => [q.orderDesc("$createdAt"), q.limit(500)] }).catch(() => ({ rows: [] as any[] }));
  const lastActionByBot = new Map<string, string>();
  for (const l of rosterLogsRes.rows as any[]) {
    if (l.bot_user_id && !lastActionByBot.has(l.bot_user_id)) lastActionByBot.set(l.bot_user_id, l.$createdAt);
  }
  const botCommentCounts = await Promise.all(
    botUsers.map(async (u: any) => {
      const r = await tables.comments.list({ queries: (q: any) => [q.equal("author_id", u.$id), q.limit(1)] }).catch(() => ({ total: 0 }));
      return [u.$id, r.total] as const;
    }),
  );
  const botCommentCountById = new Map(botCommentCounts);

  const inWindow = (iso: string, from: string, to?: string) => iso >= from && (to ? iso < to : true);
  const countIn = (rows: { $createdAt: string }[], from: string, to?: string) => rows.filter((r) => inWindow(r.$createdAt, from, to)).length;

  const signupTrendCur = countIn(users30.rows, since7);
  const signupTrendPrev = countIn(users30.rows, since14Ago, since7);
  const postsTrendCur = countIn(posts30.rows, since7);
  const postsTrendPrev = countIn(posts30.rows, since14Ago, since7);
  const secretsTrendCur = countIn(secrets30.rows, since7);
  const secretsTrendPrev = countIn(secrets30.rows, since14Ago, since7);

  // Daily active users: distinct people who posted, commented, secret-posted or voted.
  const actorRows: { id: string; at: string }[] = [
    ...posts30.rows.map((p: Posts) => ({ id: p.author_id, at: p.$createdAt })),
    ...secrets30.rows.map((s: Secrets) => ({ id: s.author_id, at: s.$createdAt })),
    ...comments14.rows.map((c: Comments) => ({ id: c.author_id ?? "", at: c.$createdAt })),
    ...votes14.rows.map((v: any) => ({ id: v.voter_id as string, at: v.$createdAt as string })),
  ].filter((r) => r.id);
  const dauToday = new Set(actorRows.filter((r) => r.at >= todayIso).map((r) => r.id)).size;
  const avgDaily = (from: string, to?: string) => {
    const days = lastNDays(14).filter((d) => (to ? d >= dayKey(from) && d < dayKey(to) : d >= dayKey(from)));
    if (days.length === 0) return 0;
    const total = days.reduce((sum, d) => sum + new Set(actorRows.filter((r) => dayKey(r.at) === d).map((r) => r.id)).size, 0);
    return Math.round(total / days.length);
  };
  const dauCur = avgDaily(since7);
  const dauPrev = avgDaily(since14Ago, since7);

  // Growth chart series (last 30 days incl. today)
  const days = lastNDays(30);
  const signupSeries = days.map((d) => users30.rows.filter((u: Users) => dayKey(u.$createdAt) === d).length);
  const postSeries = days.map((d) => posts30.rows.filter((p: Posts) => dayKey(p.$createdAt) === d).length);

  // Top builders by project upvotes
  const projectRows = projectsAll.rows as Posts[];
  const sums = new Map<string, { upvotes: number; shipped: number }>();
  for (const p of projectRows) {
    const cur = sums.get(p.author_id ?? "") ?? { upvotes: 0, shipped: 0 };
    cur.upvotes += p.upvotes ?? 0;
    if (p.status === "shipped") cur.shipped += 1;
    sums.set(p.author_id ?? "", cur);
  }
  const topBuilderIds = [...sums.entries()].sort((a, b) => b[1].upvotes - a[1].upvotes).slice(0, 5);
  const builderUsers = await getUsersByIds(topBuilderIds.map(([id]) => id));

  // Recent activity: anonymous content is shown by ALIAS ONLY (never an author), named projects by username.
  type Activity =
    | { kind: "post"; at: string; post: Posts }
    | { kind: "comment"; at: string; comment: Comments };
  const activity: Activity[] = [
    ...(posts30.rows as Posts[]).map((p): Activity => ({ kind: "post", at: p.$createdAt, post: p })),
    ...(comments14.rows as Comments[]).map((c): Activity => ({ kind: "comment", at: c.$createdAt, comment: c })),
  ]
    .filter((a) => (a.kind === "post" ? !a.post.is_removed : !a.comment.is_removed))
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 5);
  // Bot voting activity (7 days) + score histogram for realism checks.
  const botLikeRes = await tables.botLogs
    .list({ queries: (q: any) => [q.equal("action", "bot_like"), q.greaterThanEqual("$createdAt", since7), q.limit(500)] })
    .catch(() => ({ rows: [] as any[], total: 0 }));
  const botLikeCount = (botLikeRes as any).total ?? (botLikeRes.rows as any[]).length;
  const botLikeWeight = (botLikeRes.rows as any[]).reduce((a, l) => a + Number(l.weight ?? 0), 0);
  // Comment-bot activity today: volume, abstention rate and quality samples.
  const commentBotLogs = await tables.botLogs
    .list({ queries: (q: any) => [q.equal("action", "bot_comment"), q.greaterThanEqual("$createdAt", todayIso), q.orderDesc("$createdAt"), q.limit(100)] })
    .catch(() => ({ rows: [] as any[], total: 0 }));
  const cbRows = commentBotLogs.rows as any[];
  const cbTotal = (commentBotLogs as any).total ?? cbRows.length;
  const cbAbstained = cbRows.filter((r) => r.abstained).length;
  const cbAbstainRate = cbTotal > 0 ? Math.round((cbAbstained / Math.min(cbTotal, cbRows.length || 1)) * 100) : 0;
  const cbSamples = cbRows.filter((r) => !r.abstained && String(r.detail ?? "")).slice(0, 5);

  const allScores = (posts30.rows as Posts[]).map((p) => p.upvotes ?? 0);
  const scoreBuckets = [0, 20, 40, 60, 80, 100, 120, 140, 160, 180, 200, 220];
  const scoreHist = scoreBuckets.slice(0, -1).map((lo, i) => ({ label: `${lo}–${scoreBuckets[i + 1]}`, n: allScores.filter((s) => s >= lo && s < scoreBuckets[i + 1]).length }));
  const scoreHistMax = Math.max(1, ...scoreHist.map((h) => h.n));
  const scoreOverCap = allScores.filter((s) => s > 220).length;

  const activityAuthors = await getUsersByIds(
    activity.flatMap((a) => (a.kind === "post" ? (a.post.is_anonymous ? [] : [a.post.author_id ?? ""]) : a.comment.is_anonymous ? [] : [a.comment.author_id ?? ""])),
  );

  const activityText = (a: Activity): { lead: string; rest: string; href: string } => {
    if (a.kind === "post") {
      if (a.post.is_anonymous) return { lead: "Anonymous post", rest: `: “${(a.post.title?.trim() ? a.post.title : a.post.body ?? "").slice(0, 70)}”`, href: `/post/${a.post.$id}` };
      const name = activityAuthors.get(a.post.author_id ?? "")?.username ?? "someone";
      const what = a.post.type === "project" ? "posted a project" : "posted";
      return { lead: `@${name}`, rest: ` ${what}: “${a.post.title}”`, href: `/post/${a.post.$id}` };
    }
    if (a.comment.is_anonymous) {
      return { lead: a.comment.alias_name || "Anonymous", rest: ` commented: “${a.comment.body.slice(0, 70)}${a.comment.body.length > 70 ? "…" : ""}”`, href: `/post/${a.comment.target_id}#comments` };
    }
    const name = activityAuthors.get(a.comment.author_id ?? "")?.username ?? "someone";
    return { lead: `@${name}`, rest: ` commented: “${a.comment.body.slice(0, 70)}${a.comment.body.length > 70 ? "…" : ""}”`, href: `/post/${a.comment.target_id}#comments` };
  };

  return (
    <div>
      <div className="flex items-center gap-3.5 mb-[18px]">
        <Ted state="idle" size={46} />
        <div>
          <h1 className="text-page-title text-tx-strong">Founder Analytics</h1>
          <p className="text-[14.5px] text-tx-body mt-0.5">Live from the database — refreshed on every load. Visible only to the founder.</p>
        </div>
      </div>

      {/* Anonymous alias names: add/deactivate without a redeploy. Existing threads keep their stored names. */}
      <div className="mt-4">
        <AliasNamesAdmin initial={aliasNames} />
      </div>

      {/* Vital signs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="TOTAL USERS" value={totalUsers} cur={signupTrendCur} prev={signupTrendPrev} hint="accounts created" />
        <StatCard label="TOTAL POSTS" value={totalPosts} cur={postsTrendCur} prev={postsTrendPrev} hint="excluding secrets" />
        <StatCard label="TOTAL SECRETS" value={totalSecrets} cur={secretsTrendCur} prev={secretsTrendPrev} hint="anonymous posts" />
        <StatCard label="DAILY ACTIVE USERS" value={dauToday} cur={dauCur} prev={dauPrev} hint="posted, commented or voted today (UTC)" />
      </div>

      {/* Bot voting activity + score distribution (realism check: most 20–80, few >150, none >220) */}
      <Card className="p-5 mt-4">
        <h2 className="font-semibold text-tx-strong text-[15px] mb-1">Bot Voting Activity</h2>
        <p className="text-[13px] text-tx-meta mb-3">
          Bot likes in the last 7 days: {botLikeCount} votes ({botLikeWeight} score). Post score distribution below
          {scoreOverCap > 0 ? ` — ${scoreOverCap} post(s) above the 220 cap` : " — none above the 220 cap"}.
          Pause/resume likes from Moderation → Bot accounts.
        </p>
        <div className="flex items-end gap-1.5 h-28" role="img" aria-label="Post score distribution">
          {scoreHist.map((h) => (
            <div key={h.label} className="flex-1 flex flex-col items-center gap-1.5 min-w-0 h-full justify-end">
              <div className="w-full rounded-t-[3px]" style={{ height: `${Math.max(4, (h.n / scoreHistMax) * 100)}%`, background: h.n === scoreHistMax && h.n > 0 ? "var(--accent)" : "var(--segment-active)" }} title={`${h.label}: ${h.n}`} />
              <span className="font-mono text-[9px] text-tx-meta truncate w-full text-center">{h.label.split("–")[0]}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5 mt-4">
        <h2 className="font-semibold text-tx-strong text-[15px] mb-1">Comment Bot Activity</h2>
        <p className="text-[13px] text-tx-meta mb-3">
          Today: {cbTotal} comment-bot runs · abstention rate {cbAbstainRate}%
          {cbRows.length > 0 ? ` (${cbAbstained}/${cbRows.length} sampled)` : ""}. Pause/resume from Moderation → Comment bots.
        </p>
        {cbSamples.length === 0 ? (
          <p className="text-[13.5px] text-tx-meta">No bot comments yet today.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {cbSamples.map((r, i) => (
              <div key={i} className="flex items-start gap-2.5 border border-line rounded-btn bg-inset px-3 py-2">
                <span className="font-mono text-[11px] text-tx-meta shrink-0 mt-0.5">{String(r.display_name ?? "Anonymous").replace(/^Anonymous\s+/, "")}</span>
                <p className="text-[13.5px] leading-[20px] text-tx-body min-w-0">{String(r.detail ?? "")}</p>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Growth chart */}
      <Card className="p-5 mt-4">
        <h2 className="font-semibold text-tx-strong text-[15px] mb-1">Growth</h2>
        <p className="text-[13px] text-tx-meta mb-4">Signups and posts per day, last 30 days.</p>
        <GrowthChart days={days} signups={signupSeries} posts={postSeries} />
      </Card>

      {/* Leaderboard + activity */}
      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <Card className="overflow-hidden">
          <h2 className="font-semibold text-tx-strong text-[15px] px-5 pt-4 pb-2">Top Builders</h2>
          <p className="text-[12.5px] text-tx-meta px-5 pb-3">By upvotes received on projects</p>
          <div className="divide-y divide-line border-t border-line">
            {topBuilderIds.length === 0 && <p className="px-5 py-6 text-[13.5px] text-tx-meta">No projects yet.</p>}
            {topBuilderIds.map(([authorId, agg], i) => {
              const u = builderUsers.get(authorId);
              if (!u) return null;
              return (
                <Link key={authorId} href={`/u/${u.username}`} className="flex items-center gap-3 px-5 py-3 hover:bg-row-hover transition-colors duration-state min-h-[56px]">
                  <span className="font-mono text-[12px] text-tx-meta w-5 shrink-0">{i + 1}.</span>
                  <Avatar username={u.username} url={u.avatar_url} size={32} />
                  <span className="flex-1 min-w-0 flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-[12px] text-tx-primary truncate">@{u.username}</span>
                    <RoleBadge isFounder={u.is_founder} isAdmin={u.role === "admin"} />
                  </span>
                  <span className="font-mono text-[12px] text-tx-body shrink-0">{agg.upvotes.toLocaleString("en-US")} upvotes</span>
                  <span className="font-mono text-[12px] text-tx-meta shrink-0 hidden sm:inline">{agg.shipped} shipped</span>
                </Link>
              );
            })}
          </div>
        </Card>

        <Card className="overflow-hidden">
          <h2 className="font-semibold text-tx-strong text-[15px] px-5 pt-4 pb-2">Recent Activity</h2>
          <p className="text-[12.5px] text-tx-meta px-5 pb-3">The last things posted across UsteDev</p>
          <div className="divide-y divide-line border-t border-line">
            {activity.length === 0 && <p className="px-5 py-6 text-[13.5px] text-tx-meta">Nothing yet.</p>}
            {activity.map((a, i) => {
              const t = activityText(a);
              const author = a.kind === "comment" && !a.comment.is_anonymous && a.comment.author_id ? activityAuthors.get(a.comment.author_id) : a.kind === "post" && !a.post.is_anonymous ? activityAuthors.get(a.post.author_id ?? "") : undefined;
              return (
                <Link key={i} href={t.href} className="flex items-start gap-3 px-5 py-3 hover:bg-row-hover transition-colors duration-state min-h-[56px]">
                  {((a.kind === "post" && a.post.is_anonymous) || (a.kind === "comment" && a.comment.is_anonymous)) ? (
                    <span aria-hidden="true" className="w-8 h-8 rounded-full grid place-items-center border shrink-0 mt-0.5" style={{ color: "var(--badge-secret-text)", background: "var(--badge-secret-bg)", borderColor: "var(--badge-secret-border)" }}>
                      <Icon name="ghost" size={15} />
                    </span>
                  ) : author ? (
                    <Avatar username={author.username} url={author.avatar_url} size={32} />
                  ) : (
                    <Avatar username="someone" size={32} />
                  )}
                  <span className="flex-1 min-w-0">
                    <span className="block text-[13.5px] leading-[20px] text-tx-body line-clamp-2">
                      <span className="font-medium text-tx-primary">{t.lead}</span>{t.rest}
                    </span>
                    <span className="block font-mono text-[11px] text-tx-meta mt-0.5">{timeAgo(a.at)} ago</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="mt-6">
        <p className="font-mono text-[12px] tracking-wide text-tx-meta mb-2">ACCOUNTS</p>
        <div className="grid gap-4 lg:grid-cols-2 items-start">
          <Card className="overflow-hidden">
            <p className="px-5 pt-4 pb-2 font-semibold text-tx-strong text-[15px]">Real users <span className="font-mono text-[12px] text-tx-meta font-normal">({realUsers.length})</span></p>
            <div className="divide-y divide-line">
              {realUsers.slice(0, 50).map((u: any) => (
                <div key={u.$id} className="flex items-center gap-3 px-5 py-2.5 min-h-[52px]">
                  <Avatar username={u.username} url={u.avatar_url} size={32} />
                  <span className="flex-1 min-w-0">
                    <span className="block font-mono text-[12.5px] text-tx-primary truncate">@{u.username}</span>
                    <span className="block text-[12.5px] text-tx-meta truncate">{u.display_name || u.username}</span>
                  </span>
                  <span className="font-mono text-[11px] text-tx-meta shrink-0">{u.post_count ?? 0} posts · {timeAgo(u.$createdAt)}</span>
                </div>
              ))}
              {realUsers.length === 0 && <p className="px-5 py-4 text-[13.5px] text-tx-body">No real users yet.</p>}
              {realUsers.length > 50 && <p className="px-5 py-3 font-mono text-[11px] text-tx-meta">+{realUsers.length - 50} more</p>}
            </div>
          </Card>
          <Card className="overflow-hidden">
            <p className="px-5 pt-4 pb-2 font-semibold text-tx-strong text-[15px]">Bot accounts <span className="font-mono text-[12px] text-tx-meta font-normal">({botUsers.length})</span></p>
            <div className="divide-y divide-line">
              {botUsers.slice(0, 50).map((u: any) => (
                <div key={u.$id} className="flex items-center gap-3 px-5 py-2.5 min-h-[52px]">
                  <Avatar username={u.username} url={u.avatar_url} size={32} />
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-[12.5px] text-tx-primary truncate">@{u.username}</span>
                      <Badge variant="neutral">BOT</Badge>
                    </span>
                    <span className="block text-[12.5px] text-tx-meta truncate">{u.bot_persona || "bot"}</span>
                  </span>
                  <span className="font-mono text-[11px] text-tx-meta shrink-0">{u.post_count ?? 0} posts · {timeAgo(u.$createdAt)}</span>
                </div>
              ))}
              {botUsers.length === 0 && <p className="px-5 py-4 text-[13.5px] text-tx-body">No bot accounts yet. Run the bot seed.</p>}
              {botUsers.length > 50 && <p className="px-5 py-3 font-mono text-[11px] text-tx-meta">+{botUsers.length - 50} more</p>}
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-6">
        <p className="font-mono text-[12px] tracking-wide text-tx-meta mb-2">BOT ROSTER</p>
        <Card className="overflow-hidden">
          <div className="divide-y divide-line">
            {botUsers.map((u: any) => {
              const persona = personaForUsername(u.username);
              const last = lastActionByBot.get(u.$id);
              return (
                <div key={u.$id} className="flex items-center gap-3 px-5 py-3 min-h-[60px] flex-wrap">
                  <Avatar username={u.username} url={u.avatar_url} size={36} />
                  <span className="flex-1 min-w-[180px]">
                    <span className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[12.5px] text-tx-primary">@{u.username}</span>
                      <Badge variant="neutral">BOT</Badge>
                      {!!u.bot_paused && <Badge variant="error">PAUSED</Badge>}
                    </span>
                    <span className="block text-[12.5px] text-tx-meta mt-0.5 truncate">
                      {persona?.label ?? u.bot_persona ?? "bot"} · {persona ? (persona.allowedCommunities === null ? "any community" : persona.allowedCommunities.map((s) => `c/${s}`).join(", ")) : "—"}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] text-tx-meta shrink-0 text-right">
                    {u.post_count ?? 0} posts · {botCommentCountById.get(u.$id) ?? 0} comments
                    <span className="block mt-0.5">{last ? `last ${timeAgo(last)} ago` : "no actions yet"}</span>
                  </span>
                  <BotRosterToggle botUserId={u.$id} initialPaused={!!u.bot_paused} />
                </div>
              );
            })}
            {botUsers.length === 0 && <p className="px-5 py-4 text-[13.5px] text-tx-body">No bot accounts yet. Run the bot seed.</p>}
          </div>
        </Card>
      </div>

      <div className="mt-6">
        <p className="font-mono text-[12px] tracking-wide text-tx-meta mb-2">BOT ACTIVITY</p>
        <Card className="overflow-hidden">
          {botLogsRes.rows.length === 0 ? (
            <p className="px-5 py-4 text-[13.5px] text-tx-body">No bot actions logged yet.</p>
          ) : (
            <div className="divide-y divide-line">
              {botLogsRes.rows.map((l: any) => {
                const botUser = botLogUsers.get(l.bot_user_id ?? "");
                return (
                  <div key={l.$id} className="flex items-start gap-3 px-5 py-3 min-h-[56px]">
                    <Avatar username={botUser?.username ?? l.bot_username ?? "bot"} url={botUser?.avatar_url} size={32} />
                    <span className="flex-1 min-w-0">
                      <span className="block text-[13.5px] leading-[20px] text-tx-body line-clamp-2">
                        <span className="font-medium font-mono text-[12.5px] text-tx-primary">@{l.bot_username}</span>
                        <span className="text-accent"> · {l.action}</span>
                        {l.detail ? <span> — {l.detail}</span> : null}
                      </span>
                      <span className="block font-mono text-[11px] text-tx-meta mt-0.5">{timeAgo(l.$createdAt)} ago</span>
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      <p className="font-mono text-[11px] text-tx-meta mt-4">
        DAU counts distinct users who created a post, secret, comment or vote that day (UTC). Secret authors stay anonymous here too — only aggregates are shown.
      </p>
    </div>
  );
}
