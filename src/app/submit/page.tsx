import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { listCommunities, getPost, getCommunityById } from "@/server/repos";
import { SubmitForm, type SubmitInitial } from "@/components/SubmitForm";
import { Card } from "@/components/ui";
import { RailSlot } from "@/components/RailSlot";

export const dynamic = "force-dynamic";

export const metadata = { title: "New post" };

export default async function SubmitPage({ searchParams }: { searchParams: Promise<{ type?: string; title?: string; edit?: string }> }) {
  const sp = await searchParams;
  const viewer = await getCurrentUser();
  if (!viewer) redirect("/login");
  const res = await listCommunities(100);

  let editingId: string | undefined;
  let initial: SubmitInitial | undefined;
  let initialTab: "text" | "link" | "project" | "secret" =
    sp.type === "secret" ? "secret" : sp.type === "project" ? "project" : sp.type === "link" ? "link" : "text";

  if (sp.edit) {
    const post = await getPost(sp.edit);
    if (!post || post.is_removed) redirect("/");
    if (post.author_id !== viewer.$id) redirect(`/post/${post.$id}`);
    const community = post.community_id ? await getCommunityById(post.community_id) : null;
    editingId = post.$id;
    initialTab = post.type === "project" ? "project" : post.link_url ? "link" : "text";
    initial = {
      title: post.title,
      body: post.body ?? "",
      community_slug: community?.slug ?? "",
      tech_stack: post.tech_stack ?? [],
      repo_url: post.repo_url ?? "",
      live_url: post.live_url ?? "",
      link_url: post.link_url ?? "",
      looking_for: post.looking_for ?? "",
      collab_intent: post.collab_intent ?? "none",
      compensation: post.compensation ?? "learning",
      is_open_to_collab: !!post.is_open_to_collab,
      status: post.status ?? null,
    };
  }

  return (
    <div>
      <h1 className="text-page-title text-tx-strong">{editingId ? "Edit post" : "New post"}</h1>
      <p className="text-[14.5px] text-tx-body mt-1 mb-[18px]">Share what you&apos;re building or ask the campus.</p>
      <SubmitForm
        communities={res.rows.map((c) => ({ slug: c.slug, name: c.name }))}
        initialTab={initialTab}
        initialTitle={sp.title ?? ""}
        editingId={editingId}
        initial={initial}
      />
      <RailSlot>
        <Card className="p-4">
          <h2 className="font-semibold text-tx-strong text-[14px] mb-3">Good posts</h2>
          <p className="text-[14px] leading-[21px] text-tx-body">
            Say what it does, what&apos;s working, and exactly what you need. Specific asks get replies.
          </p>
        </Card>
        <Card className="p-4">
          <h2 className="font-semibold text-tx-strong text-[14px] mb-3">Before you post</h2>
          <p className="text-[14px] leading-[21px] text-tx-body">
            Search first. Keep it kind. Secrets go in the <Link href="/secrets" className="text-accent hover:brightness-110">Secrets tab</Link>, not here.
          </p>
        </Card>
      </RailSlot>
    </div>
  );
}
