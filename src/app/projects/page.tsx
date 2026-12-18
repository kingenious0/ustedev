import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { SortSelect } from "@/components/SortSelect";
import { listPosts, getUsersByIds, getCommunitiesByIds, getVotesFor, listAttachmentsFor, getSavesFor } from "@/server/repos";
import { ProjectRow } from "@/components/PostCard";
import { EmptyState, Card, Tag } from "@/components/ui";
import { RailSlot } from "@/components/RailSlot";
import { chipLinkCls, chipStyle } from "@/components/ui";

export const dynamic = "force-dynamic";

const STATUSES = [
  { key: "", label: "All" },
  { key: "shipped", label: "Shipped" },
  { key: "in_progress", label: "In progress" },
  { key: "abandoned", label: "Abandoned" },
];

export const metadata = { title: "Projects" };

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ status?: string; tech?: string; open?: string; sort?: string; mine?: string }> }) {
  const sp = await searchParams;
  const status = STATUSES.some((s) => s.key === sp.status) ? sp.status ?? "" : "";
  const tech = (sp.tech ?? "").trim().toLowerCase();
  const openOnly = sp.open === "1";
  const sort = sp.sort === "new" ? "new" : "top";
  const mine = sp.mine === "1";
  const viewer = await getCurrentUser();
  if (mine && !viewer) redirect("/login");

  const link = (s: string, t: string, o: boolean, so: string, m = mine) =>
    `/projects?${new URLSearchParams({
      ...(s ? { status: s } : {}),
      ...(t ? { tech: t } : {}),
      ...(o ? { open: "1" } : {}),
      ...(so !== "top" ? { sort: so } : {}),
      ...(m ? { mine: "1" } : {}),
    }).toString()}`;

  const [res, allProjects] = await Promise.all([
    listPosts({ type: "project", status: status || undefined, tech: tech || undefined, openToCollab: openOnly || undefined, authorId: mine && viewer ? viewer.$id : undefined, sort, limit: 30 }),
    listPosts({ type: "project", limit: 100 }),
  ]);
  const stackCounts = new Map<string, number>();
  for (const p of allProjects.rows) for (const t of p.tech_stack ?? []) stackCounts.set(t, (stackCounts.get(t) ?? 0) + 1);
  const popularStacks = [...stackCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t]) => t);

  const posts = res.rows;
  const [authors, communities, votes, attachments, saves] = await Promise.all([
    getUsersByIds(posts.map((p) => p.author_id ?? "")),
    getCommunitiesByIds(posts.map((p) => p.community_id ?? "")),
    getVotesFor(viewer?.$id ?? null, "post", posts.map((p) => p.$id)),
    listAttachmentsFor("post", posts.map((p) => p.$id)),
    getSavesFor(viewer?.$id ?? null, "post", posts.map((p) => p.$id)),
  ]);

  return (
    <div>
      <div className="flex items-end justify-between gap-4 flex-wrap mb-[18px]">
        <div>
          <h1 className="text-page-title text-tx-strong">Projects</h1>
          <p className="text-[14.5px] text-tx-body mt-1">Shipped, shipping, or abandoned at 80%.</p>
        </div>
        <Link href={viewer ? "/submit?type=project" : "/login"} className="inline-flex items-center bg-accent text-on-accent font-semibold text-[14px] px-4 py-2 rounded-btn min-h-[40px] hover:brightness-110 transition duration-state">
          Post a project
        </Link>
      </div>

      <div className="flex items-center gap-2 flex-wrap mb-2.5">
        <Link href={link(status, tech, openOnly, sort, false)} aria-pressed={!mine} className={chipLinkCls(!mine)} style={chipStyle(!mine)}>All Projects</Link>
        <Link href={link(status, tech, openOnly, sort, true)} aria-pressed={mine} className={chipLinkCls(mine)} style={chipStyle(mine)}>My Projects</Link>
      </div>

      <div className="flex items-center gap-2 flex-wrap mb-3.5">
        {STATUSES.map((s) => (
          <Link key={s.label} href={link(s.key, tech, openOnly, sort)} aria-current={status === s.key ? "true" : undefined} className={chipLinkCls(status === s.key)} style={chipStyle(status === s.key)}>{s.label}</Link>
        ))}
        <Link href={link(status, tech, !openOnly, sort)} aria-pressed={openOnly} className={chipLinkCls(openOnly)} style={chipStyle(openOnly)}>Open to collab</Link>
        <span className="ml-auto text-[13.5px] inline-flex items-center gap-2">
          <span className="text-tx-meta">Sort:</span>
          <SortSelect value={sort} options={[{ value: "new", label: "Newest" }, { value: "top", label: "Most Upvoted" }]} />
        </span>
      </div>
      {tech && (
        <p className="text-[13px] text-tx-meta mb-3">
          Showing <span className="text-tx-primary font-mono text-[12px]">{tech}</span>{" "}
          <Link href={link(status, "", openOnly, sort)} className="text-accent ml-1 min-h-[44px] inline-flex items-center">clear</Link>
        </p>
      )}

      <Card className="overflow-hidden">
        {posts.length === 0 ? (
          mine ? (
            <EmptyState
              mascot="shipped"
              title="No projects yet"
              body="Ship something, then post it here so people can find it."
              action={
                <Link href="/submit?type=project" className="inline-flex items-center bg-accent text-on-accent font-semibold text-[14px] px-4 py-2 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state">
                  Post a project
                </Link>
              }
            />
          ) : (
            <EmptyState mascot={status === "shipped" ? "shipped" : "idle"} title="No projects here yet." body="Be the first to ship one." />
          )
        ) : (
          posts.map((p) => (
            <ProjectRow
              key={p.$id}
              post={p}
              author={authors.get(p.author_id ?? "") ?? null}
              community={p.community_id ? communities.get(p.community_id) ?? null : null}
              vote={votes.get(p.$id) ?? null}
              attachments={attachments.get(p.$id) ?? []}
              saved={saves.get(p.$id) ?? false}
              isLoggedIn={!!viewer}
              viewerId={viewer?.$id ?? null}
            />
          ))
        )}
      </Card>

      <RailSlot>
        <Card className="p-4">
          <h2 className="font-semibold text-tx-strong text-[14px] mb-3">Got something to show?</h2>
          <p className="text-[14px] leading-[21px] text-tx-body mb-3.5">Post it with a repo link and what you need help with.</p>
          <Link href={viewer ? "/submit?type=project" : "/login"} className="w-full inline-flex items-center justify-center bg-accent text-on-accent font-semibold text-[14px] px-4 py-2.5 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state">
            Post a project
          </Link>
        </Card>
        {popularStacks.length > 0 && (
          <Card className="p-4">
            <h2 className="font-semibold text-tx-strong text-[14px] mb-3">Popular stacks</h2>
            <div className="flex flex-wrap gap-1.5">
              {popularStacks.map((t) => (
                <Link key={t} href={link(status, tech === t ? "" : t, openOnly, sort)} aria-pressed={tech === t}>
                  <span className={tech === t ? "ring-1 ring-accent rounded-badge inline-block" : "inline-block"}><Tag>{t}</Tag></span>
                </Link>
              ))}
            </div>
          </Card>
        )}
      </RailSlot>
    </div>
  );
}
