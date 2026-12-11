import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { listCommunities } from "@/server/repos";
import { SubmitForm } from "@/components/SubmitForm";

export const dynamic = "force-dynamic";

export default async function SubmitPage({ searchParams }: { searchParams: Promise<{ type?: string; title?: string }> }) {
  const sp = await searchParams;
  const viewer = await getCurrentUser();
  if (!viewer) redirect("/login");
  const res = await listCommunities(100);
  const initialTab = sp.type === "secret" ? "secret" : sp.type === "discussion" ? "discussion" : "project";
  return (
    <div className="max-w-[640px]">
      <h1 className="font-headline text-headline-lg text-text-primary">New post</h1>
      <div className="mt-xl">
        <SubmitForm
          communities={res.rows.map((c) => ({ slug: c.slug, name: c.name }))}
          initialTab={initialTab as "project" | "discussion" | "secret"}
          initialTitle={sp.title ?? ""}
        />
      </div>
    </div>
  );
}
