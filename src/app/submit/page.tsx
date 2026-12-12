import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { listCommunities } from "@/server/repos";
import { SubmitForm } from "@/components/SubmitForm";
import { Card } from "@/components/ui";
import { RailSlot } from "@/components/RailSlot";

export const dynamic = "force-dynamic";

export default async function SubmitPage({ searchParams }: { searchParams: Promise<{ type?: string; title?: string }> }) {
  const sp = await searchParams;
  const viewer = await getCurrentUser();
  if (!viewer) redirect("/login");
  const res = await listCommunities(100);
  const initialTab =
    sp.type === "secret" ? "secret" : sp.type === "project" ? "project" : sp.type === "link" ? "link" : "text";
  return (
    <div>
      <h1 className="text-page-title text-tx-strong">New post</h1>
      <p className="text-[14.5px] text-tx-body mt-1 mb-[18px]">Share what you&apos;re building or ask the campus.</p>
      <SubmitForm
        communities={res.rows.map((c) => ({ slug: c.slug, name: c.name }))}
        initialTab={initialTab as "text" | "link" | "project" | "secret"}
        initialTitle={sp.title ?? ""}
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
