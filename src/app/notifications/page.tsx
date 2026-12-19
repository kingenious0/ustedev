import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { listNotifications, getUsersByIds, getComment } from "@/server/repos";
import { Avatar } from "@/components/Avatar";
import { AliasAvatar } from "@/components/AliasAvatar";
import { aliasColorIndex } from "@/lib/alias-display";
import { EmptyState, Card, chipLinkCls, chipStyle } from "@/components/ui";
import { MarkAllReadButton, NotificationRowLink } from "@/components/NotificationsClient";
import { timeAgo } from "@/lib/format";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";

const FILTERS: Record<string, { label: string; types: string[] }> = {
  all: { label: "All", types: ["reply", "mention", "collab_request", "milestone", "secret_reply", "follow", "community_post", "secret_post", "admin_removed"] },
  mentions: { label: "Mentions", types: ["mention"] },
  replies: { label: "Replies", types: ["reply", "secret_reply"] },
  community: { label: "Community posts", types: ["community_post"] },
  secrets: { label: "Anonymous posts", types: ["secret_post"] },
};

const GROUPS: Array<{ key: string; label: string; types: string[] }> = [
  { key: "mentions", label: "Mentions", types: ["mention"] },
  { key: "replies", label: "Replies", types: ["reply", "secret_reply"] },
  { key: "community", label: "Community posts", types: ["community_post"] },
  { key: "secrets", label: "Anonymous posts", types: ["secret_post"] },
  { key: "other", label: "Other", types: ["collab_request", "milestone", "follow", "admin_removed"] },
];

export const metadata = { title: "Notifications" };

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const sp = await searchParams;
  const filterKey = FILTERS[sp.filter ?? ""] ? sp.filter! : "all";
  const viewer = await getCurrentUser();
  if (!viewer) redirect("/login");

  const res = await listNotifications(viewer.$id);
  const rows = res.rows.filter((n) => FILTERS[filterKey].types.includes((n.type as string | undefined) ?? ""));
  const actors = await getUsersByIds(res.rows.map((n) => n.actor_id ?? ""));

  // Deep links: comment-targeted notifications jump straight to that comment.
  const commentHrefs = new Map<string, string>();
  await Promise.all(
    res.rows
      .filter((n) => (n.target_type ?? "") === "comment")
      .map(async (n) => {
        if (!n.target_id) return;
        const comment = await getComment(n.target_id).catch(() => null);
        if (comment) {
          commentHrefs.set(n.$id, comment.target_type === "secret" ? `/secrets/${comment.target_id}#comment-${comment.$id}` : `/post/${comment.target_id}#comment-${comment.$id}`);
        }
      }),
  );
  const hrefFor = (n: (typeof rows)[number], fallback: string) => commentHrefs.get(n.$id) ?? fallback;

  const textFor = (n: (typeof rows)[number]): { lead: string; rest: string; href: string } => {
    const actor = n.actor_id ? actors.get(n.actor_id) : null;
    // Anonymous-origin notifications carry the alias inside the preview ("Anonymous Kenkey replied: …").
    const aliasMatch = !actor && n.preview?.startsWith("Anonymous ") ? n.preview.match(/^(Anonymous [^:]+): ([\s\S]*)$/) : null;
    const who = actor ? `@${actor.username}` : aliasMatch?.[1] ?? "Someone";
    switch (n.type) {
      case "reply": return { lead: who, rest: aliasMatch ? `: “${aliasMatch[2]}”` : ` replied: “${n.preview}”`, href: hrefFor(n, `/post/${n.target_id}`) };
      case "secret_reply": return { lead: who, rest: aliasMatch ? `: “${aliasMatch[2]}”` : " replied to your post", href: hrefFor(n, `/post/${n.target_id}`) };
      case "mention": return { lead: who, rest: aliasMatch ? `: “${aliasMatch[2]}”` : ` mentioned you: “${n.preview}”`, href: hrefFor(n, `/post/${n.target_id}`) };
      case "collab_request": return { lead: who, rest: ` wants to help with “${n.preview}”`, href: `/post/${n.target_id}` };
      case "follow": return { lead: who, rest: " followed you", href: actor ? `/u/${actor.username}` : "/" };
      case "milestone": return { lead: "Milestone", rest: `: ${n.preview}`, href: `/post/${n.target_id}` };
      case "community_post": return { lead: "New post", rest: ` in ${n.preview || "a community"}`, href: n.target_id ? `/post/${n.target_id}` : "/" };
      case "secret_post": return { lead: aliasMatch?.[1] ?? "Anonymous", rest: aliasMatch ? `: “${aliasMatch[2]}”` : ": someone posted anonymously", href: n.target_id ? `/post/${n.target_id}` : "/?filter=posts" };
      case "admin_removed": return { lead: "Moderation", rest: `: ${n.preview}`, href: hrefFor(n, `/post/${n.target_id}`) };
      default: return { lead: who, rest: "", href: "/" };
    }
  };

  const groups = filterKey === "all"
    ? GROUPS.map((g) => ({ ...g, rows: rows.filter((n) => g.types.includes((n.type as string | undefined) ?? "")) })).filter((g) => g.rows.length > 0)
    : [{ key: filterKey, label: FILTERS[filterKey].label, rows }];

  return (
    <div>
      <div className="flex items-end justify-between gap-4 flex-wrap mb-[18px]">
        <div>
          <h1 className="text-page-title text-tx-strong">Notifications</h1>
          <p className="text-[14.5px] text-tx-body mt-1">Mentions, replies, community posts and anonymous posts.</p>
        </div>
        <MarkAllReadButton />
      </div>

      <div className="flex items-center gap-2 flex-wrap mb-3.5">
        {Object.entries(FILTERS).map(([key, f]) => (
          <Link key={key} href={key === "all" ? "/notifications" : `/notifications?filter=${key}`} aria-pressed={filterKey === key} className={chipLinkCls(filterKey === key)} style={chipStyle(filterKey === key)}>{f.label}</Link>
        ))}
      </div>

      {rows.length === 0 ? (
        <Card className="overflow-hidden">
          <EmptyState title="Nothing here yet." body="Replies, mentions, community posts and anonymous-post alerts will land here." />
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {groups.map((group) => (
            <section key={group.key} aria-label={group.label}>
              <h2 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-tx-meta mb-2 px-1">{group.label}</h2>
              <Card className="overflow-hidden">
                {group.rows.map((n) => {
                  const actor = n.actor_id ? actors.get(n.actor_id) : null;
                  const t = textFor(n);
                  const anonymous = n.type === "secret_reply" || n.type === "secret_post" || !actor;
                  // Alias only ever comes from public preview text ("Anonymous Kenkey replied: …").
                  const aliasFromPreview = anonymous && n.preview?.startsWith("Anonymous ") ? n.preview.split(":")[0].replace(/\s+(replied|posted|commented)$/, "").trim() : "";
                  return (
                    <NotificationRowLink
                      key={n.$id}
                      id={n.$id}
                      href={t.href}
                      isRead={!!n.is_read}
                      className="flex items-center gap-3.5 px-4 py-4 border-b border-line last:border-0 transition-colors duration-state hover:bg-row-hover"
                      style={n.is_read ? undefined : { background: "var(--row-hover)" }}
                    >
                      {anonymous ? (
                        aliasFromPreview ? (
                          <AliasAvatar aliasName={aliasFromPreview} colorIndex={aliasColorIndex(aliasFromPreview)} size={24} withName />
                        ) : (
                          <span aria-hidden="true" className="w-6 h-6 rounded-full grid place-items-center font-semibold text-[12px] shrink-0 border" style={{ color: "var(--badge-secret-text)", background: "var(--badge-secret-bg)", borderColor: "var(--badge-secret-border)" }}><Icon name="ghost" size={12} /></span>
                        )
                      ) : (
                        <Avatar username={actor!.username} url={actor!.avatar_url} size={36} />
                      )}
                      <span className="flex-1 min-w-0">
                        <span className="block text-[14.5px] leading-[21px] text-tx-body">
                          <span className="font-medium text-tx-strong">{t.lead}</span>
                          <span className="line-clamp-2">{t.rest}</span>
                        </span>
                        <span className="block text-[13px] text-tx-meta mt-0.5">{timeAgo(n.$createdAt)} ago</span>
                      </span>
                      {n.type === "collab_request" && (
                        <span className="shrink-0 inline-flex items-center bg-accent text-on-accent font-semibold text-[13px] px-3 py-1.5 rounded-btn min-h-[36px]">View</span>
                      )}
                      {!n.is_read && <span aria-hidden="true" className="w-2 h-2 rounded-full bg-accent shrink-0" />}
                    </NotificationRowLink>
                  );
                })}
              </Card>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
