import { getCurrentUser } from "@/server/auth";
import { listSecrets, getVotesFor, listAttachmentsFor, getSavesFor, getUsersByIds } from "@/server/repos";
import { SecretRow } from "@/components/PostCard";
import { EmptyState, Card } from "@/components/ui";
import { SecretComposer } from "@/components/SecretComposer";
import { RulesBanner } from "@/components/RulesBanner";
import { Ted } from "@/components/Ted";

export const dynamic = "force-dynamic";

export const metadata = { title: "Secrets" };

export default async function SecretsPage() {
  const viewer = await getCurrentUser();
  const res = await listSecrets(30, 0, "new");
  const [votes, attachments, saves, secretAuthors] = await Promise.all([
    getVotesFor(viewer?.$id ?? null, "secret", res.rows.map((s) => s.$id)),
    listAttachmentsFor("secret", res.rows.map((s) => s.$id)),
    getSavesFor(viewer?.$id ?? null, "secret", res.rows.map((s) => s.$id)),
    getUsersByIds(res.rows.map((s) => s.author_id)),
  ]);

  return (
    <div>
      <div className="flex items-center gap-3.5">
        <Ted state="secret" size={46} />
        <div>
          <h1 className="text-page-title text-tx-strong">Secrets</h1>
          <p className="text-[14.5px] text-tx-body mt-0.5">Anonymous. Be honest, not cruel.</p>
        </div>
      </div>
      <div className="mb-[18px]" />

      <div className="mb-[18px] flex flex-col gap-2.5">
        <SecretComposer isLoggedIn={!!viewer} />
        <RulesBanner />
      </div>

      <Card className="overflow-hidden">
        {res.rows.length === 0 ? (
          <EmptyState mascot="secret" title="Nothing here yet. Be the first." body="Say the honest thing. Nobody will know it was you." />
        ) : (
          res.rows.map((s) => (
            <SecretRow key={s.$id} secret={s} vote={votes.get(s.$id) ?? null} attachments={attachments.get(s.$id) ?? []} saved={saves.get(s.$id) ?? false} isLoggedIn={!!viewer} viewerId={viewer?.$id ?? null} viewerIsAdmin={viewer?.role === "admin"} authorUsername={viewer && (viewer.$id === s.author_id || viewer.role === "admin") ? secretAuthors.get(s.author_id)?.username ?? null : null} />
          ))
        )}
      </Card>

    </div>
  );
}
