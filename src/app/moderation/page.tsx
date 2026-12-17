import { notFound } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { listReportsByStatus, listActiveBans, getPost, getSecret, getComment, getUserById, getUsersByIds, getBotSettings, getWelcomeAnnouncement } from "@/server/repos";
import { ModerationClient, type ReportView, type BanView } from "@/components/ModerationClient";

export const dynamic = "force-dynamic";

async function toViews(reports: Awaited<ReturnType<typeof listReportsByStatus>>["rows"]): Promise<ReportView[]> {
  const out: ReportView[] = [];
  for (const r of reports) {
    let targetBody = "";
    let targetTitle = "";
    let authorId = "";
    if (r.target_type === "post") {
      const p = await getPost(r.target_id);
      targetBody = p?.body ?? "";
      targetTitle = p?.title ?? "";
      authorId = p?.author_id ?? "";
    } else if (r.target_type === "secret") {
      const s = await getSecret(r.target_id);
      targetBody = s?.body ?? "";
      authorId = s?.author_id ?? "";
    } else {
      const c = await getComment(r.target_id);
      targetBody = c?.body ?? "";
      authorId = c?.author_id ?? "";
    }
    const [author, reporter] = await Promise.all([getUserById(authorId), getUserById(r.reporter_id)]);
    out.push({
      id: r.$id,
      reason: r.reason,
      note: r.note ?? "",
      targetType: r.target_type,
      targetBody,
      targetTitle,
      authorUsername: author?.username ?? "unknown",
      reporterUsername: reporter?.username ?? "unknown",
      createdAt: r.$createdAt,
      status: String(r.status ?? "pending"),
      action: r.action ?? "",
      moderatorNote: r.moderator_note ?? "",
    });
  }
  return out;
}

export const metadata = { title: "Moderation" };

export default async function ModerationPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await searchParams;
  const viewer = await getCurrentUser();
  if (!viewer || viewer.role !== "admin") notFound();

  const [pendingRes, resolvedRes, dismissedRes, bansRes, botSettings, welcomeRes] = await Promise.all([
    listReportsByStatus("pending"),
    listReportsByStatus("resolved"),
    listReportsByStatus("dismissed"),
    listActiveBans(),
    getBotSettings(),
    getWelcomeAnnouncement().catch(() => null),
  ]);
  const [pending, resolved, dismissed, banned] = await Promise.all([
    toViews(pendingRes.rows),
    toViews(resolvedRes.rows),
    toViews(dismissedRes.rows),
    (async (): Promise<BanView[]> => {
      const users = await getUsersByIds([
        ...bansRes.rows.map((b) => b.user_id),
        ...bansRes.rows.map((b) => b.banned_by),
      ]);
      return bansRes.rows.map((b) => ({
        id: b.$id,
        username: users.get(b.user_id)?.username ?? "unknown",
        reason: b.reason ?? "",
        bannedBy: users.get(b.banned_by)?.username ?? "unknown",
        createdAt: b.$createdAt,
      }));
    })(),
  ]);

  return (
    <div>
      <h1 className="text-page-title text-tx-strong">Moderation</h1>
      <p className="text-[14.5px] text-tx-body mt-1">Authors on secrets are visible here, and only here.</p>
      <div className="mt-lg">
        <ModerationClient pending={pending} resolved={[...resolved, ...dismissed]} banned={banned} botsPaused={!!botSettings?.paused} welcome={welcomeRes ? { title: welcomeRes.title ?? "", body: welcomeRes.body ?? "", isActive: !!welcomeRes.is_active } : null} />
      </div>
    </div>
  );
}
