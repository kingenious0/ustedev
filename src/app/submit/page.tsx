import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { listCommunities, getPost, getCommunityById } from "@/server/repos";
import { SubmitForm, type SubmitInitial } from "@/components/SubmitForm";
import { isPostAuthor } from "@/server/sealed";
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
  let initialTab: "post" | "poll" | "question" | "project" =
    sp.type === "project" ? "project" : sp.type === "poll" ? "poll" : sp.type === "question" ? "question" : "post";

  if (sp.edit) {
    const post = await getPost(sp.edit);
    if (!post || post.is_removed) redirect("/");
    if (!(await isPostAuthor(viewer.$id, post))) redirect(`/post/${post.$id}`);
    const community = post.community_id ? await getCommunityById(post.community_id) : null;
    editingId = post.$id;
    initialTab = post.type === "project" ? "project" : post.type === "poll" ? "poll" : post.type === "question" ? "question" : "post";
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
      <p className="text-[14.5px] text-tx-body mt-1 mb-[18px]">What&apos;s the gist? Say it. No name attached.</p>
      <SubmitForm
        communities={res.rows.map((c) => ({ slug: c.slug, name: c.name }))}
        initialTab={initialTab}
        initialTitle={sp.title ?? ""}
        editingId={editingId}
        initial={initial}
        username={viewer.username}
      />
      <RailSlot>
        <Card className="p-4">
          <h2 className="font-semibold text-tx-strong text-[14px] mb-3">Good posts</h2>
          <p className="text-[14px] leading-[21px] text-tx-body">
            Be specific. Real campus gist, honest questions, or real projects. Vague posts get ignored.
          </p>
        </Card>
        <Card className="p-4">
          <h2 className="font-semibold text-tx-strong text-[14px] mb-3">Before you post</h2>
          <p className="text-[14px] leading-[21px] text-tx-body">
            Search first. Keep it kind. Your name is never shown to other students unless you choose “Post as me” — projects are always posted under your name. Read the <Link href="/rules" className="text-accent hover:brightness-110">community rules</Link>.
          </p>
        </Card>
      </RailSlot>
    </div>
  );
}
