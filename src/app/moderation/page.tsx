/* eslint-disable @typescript-eslint/no-explicit-any */
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { listReportsByStatus, listActiveBans, getPost, getSecret, getComment, getBotSettings, getWelcomeAnnouncement } from "@/server/repos";
import { ModerationClient, type ReportView, type BanView, type QueueTargetView } from "@/components/ModerationClient";
import { AliasNamesAdmin } from "@/components/AliasNamesAdmin";
import { CampusIntroEditor } from "@/components/CampusIntroEditor";
import { getAppConfig } from "@/server/sealed";
import { tables } from "@/server/appwrite";
import { Query } from "node-appwrite";

export const dynamic = "force-dynamic";

async function targetContent(targetType: string, targetId: string): Promise<{ title: string; body: string }> {
  if (targetType === "comment") {
    const c = await getComment(targetId).catch(() => null);
    return { title: "", body: c?.body ?? "" };
  }
  const p = await getPost(targetId).catch(() => null);
  if (p) return { title: p.title?.trim() ? p.title : (p.body ?? "").slice(0, 80), body: p.body ?? "" };
  const s = await getSecret(targetId).catch(() => null);
  return { title: "", body: s?.body ?? "" };
}

/** Resolved-log rows: content + reason + outcome only. Authors/reporters are never included. */
async function toViews(reports: Awaited<ReturnType<typeof listReportsByStatus>>["rows"]): Promise<ReportView[]> {
  const out: ReportView[] = [];
  for (const r of reports) {
    const { title, body } = await targetContent(r.target_type, r.target_id);
    out.push({
      id: r.$id,
      reason: r.reason,
      note: r.note ?? "",
      targetType: r.target_type,
      targetBody: body,
      targetTitle: title,
      createdAt: r.$createdAt,
      status: String(r.status ?? "pending"),
      action: r.action ?? "",
      moderatorNote: r.moderator_note ?? "",
    });
  }
  return out;
}

/** Pending queue grouped by target: content, reasons, distinct-reporter count. No author, ever. */
async function toQueue(reports: Awaited<ReturnType<typeof listReportsByStatus>>["rows"]): Promise<QueueTargetView[]> {
  const groups = new Map<string, QueueTargetView & { reasonsSet: Set<string> }>();
  for (const r of reports) {
    const key = `${r.target_type}:${r.target_id}`;
    let g = groups.get(key);
    if (!g) {
      const { title, body } = await targetContent(r.target_type, r.target_id);
      g = {
        targetType: r.target_type, targetId: r.target_id, targetTitle: title, targetBody: body,
        reportCount: 0, reasons: [], createdAt: r.$createdAt, reasonsSet: new Set<string>(),
      };
      groups.set(key, g);
    }
    g.reportCount += 1;
    g.reasonsSet.add(r.reason);
    if (r.$createdAt < g.createdAt) g.createdAt = r.$createdAt;
  }
  return [...groups.values()].map(({ reasonsSet, ...g }) => ({ ...g, reasons: [...reasonsSet] }));
}

export const metadata = { title: "Moderation" };

export default async function ModerationPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await searchParams;
  const viewer = await getCurrentUser();
  if (!viewer || viewer.role !== "admin") notFound();

  const [pendingRes, resolvedRes, dismissedRes, bansRes, botSettings, welcomeRes, aliasRes] = await Promise.all([
    listReportsByStatus("pending"),
    listReportsByStatus("resolved"),
    listReportsByStatus("dismissed"),
    listActiveBans(),
    getBotSettings(),
    getWelcomeAnnouncement().catch(() => null),
    tables.aliasNames.list({ queries: (q: any) => [Query.orderAsc("name"), Query.limit(500)] }).catch(() => ({ rows: [] as any[] })),
  ]);
  const aliasNames = (aliasRes.rows as any[]).map((r) => ({ name: String(r.name), isActive: !!r.is_active }));
  const campusIntro = await getAppConfig<{ body?: string; active?: boolean }>("campus_intro").catch(() => ({ body: "", active: true }));
  const commentBots = await getAppConfig<{ paused?: boolean }>("comment_bots").catch(() => ({ paused: false }));
  const postBotsCfg = await getAppConfig<{ paused?: boolean }>("bot_posts").catch(() => ({ paused: false }));
  const likeBotsCfg = await getAppConfig<{ paused?: boolean }>("bot_likes").catch(() => ({ paused: false }));
  const [pending, resolved, banned] = await Promise.all([
    toQueue(pendingRes.rows),
    toViews([...resolvedRes.rows, ...dismissedRes.rows]),
    Promise.resolve<BanView[]>(
      bansRes.rows.map((b) => ({ id: b.$id, reason: b.reason ?? "", createdAt: b.$createdAt })),
    ),
  ]);

  return (
    <div>
      <h1 className="text-page-title text-tx-strong">Moderation</h1>
      <p className="text-[14.5px] text-tx-body mt-1">Reports only — authors are never shown here.</p>
      <div className="mt-lg">
        <CampusIntroEditor initialBody={campusIntro.body ?? ""} initialActive={campusIntro.active !== false} />
        <AliasNamesAdmin initial={aliasNames} />
        <ModerationClient pending={pending} resolved={resolved} banned={banned} postBotsPaused={!!botSettings?.paused || !!postBotsCfg?.paused} likeBotsPaused={!!botSettings?.paused || !!likeBotsCfg?.paused} commentBotsPaused={!!commentBots?.paused} welcome={welcomeRes ? { title: welcomeRes.title ?? "", body: welcomeRes.body ?? "", isActive: !!welcomeRes.is_active } : null} />
      </div>
    </div>
  );
}
