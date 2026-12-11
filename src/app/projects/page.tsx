import Link from "next/link";
import { getCurrentUser } from "@/server/auth";
import { listPosts, getUsersByIds, getCommunitiesByIds, getVotesFor } from "@/server/repos";
import { PostCard } from "@/components/PostCard";
import { EmptyState } from "@/components/EmptyState";

export const dynamic = "force-dynamic";

const STATUSES = [
  { key: "", label: "All" },
  { key: "shipped", label: "Shipped" },
  { key: "in_progress", label: "In progress" },
  { key: "abandoned", label: "Abandoned" },
];

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ status?: string; tech?: string }> }) {
  const sp = await searchParams;
  const status = STATUSES.some((s) => s.key === sp.status) ? sp.status ?? "" : "";
  const tech = (sp.tech ?? "").trim().toLowerCase();
  const viewer = await getCurrentUser();

  const [res, allProjects] = await Promise.all([
    listPosts({ type: "project", status: status || undefined, tech: tech || undefined, limit: 30 }),
    listPosts({ type: "project", limit: 100 }),
  ]);
  const techList = [...new Set(allProjects.rows.flatMap((p) => p.tech_stack ?? []))].slice(0, 14);
  const posts = res.rows;
  const [authors, communities, votes] = await Promise.all([
    getUsersByIds(posts.map((p) => p.author_id)),
    getCommunitiesByIds(posts.map((p) => p.community_id ?? "")),
    getVotesFor(viewer?.$id ?? null, "post", posts.map((p) => p.$id)),
  ]);

  const link = (s: string, t?: string) => `/projects?${new URLSearchParams({ ...(s ? { status: s } : {}), ...(t ? { tech: t } : {}) }).toString()}`;

  return (
    <div>
      <h1 className="font-headline text-headline-lg text-text-primary">Projects</h1>
      <p className="font-body text-body-md text-text-body mt-1">things AAMUSTED students actually built.</p>

      <div className="flex items-center gap-lg mt-lg pb-md flex-wrap">
        {STATUSES.map((s) => (
          <Link key={s.label} href={link(s.key, tech)} className={`font-label text-label-md transition-colors duration-state-change ease-state-change ${status === s.key ? "text-accent" : "text-text-meta hover:text-accent"}`}>{s.label}</Link>
        ))}
      </div>
      {techList.length > 0 && (
        <div className="flex items-center gap-x-md gap-y-xs flex-wrap pb-md border-b border-border-subtle">
          <span className="font-label text-label-sm text-text-faint">STACK</span>
          {techList.map((t) => (
            <Link key={t} href={link(status, tech === t ? "" : t)} className={`font-label text-label-md transition-colors duration-state-change ease-state-change ${tech === t ? "text-accent" : "text-text-meta hover:text-accent"}`}>{t}</Link>
          ))}
          {tech && <Link href={link(status)} className="font-label text-label-md text-danger hover:text-danger-hover">clear</Link>}
        </div>
      )}

      <div>
        {posts.length === 0 ? (
          <EmptyState title="No projects here yet." body="Be the first to ship one." />
        ) : (
          posts.map((p) => (
            <PostCard
              key={p.$id}
              post={p}
              author={authors.get(p.author_id) ?? null}
              community={p.community_id ? communities.get(p.community_id) ?? null : null}
              vote={votes.get(p.$id) ?? null}
              showStatus
              upvoteOnly
            />
          ))
        )}
      </div>
    </div>
  );
}
