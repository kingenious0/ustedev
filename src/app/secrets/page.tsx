import { getCurrentUser } from "@/server/auth";
import { listSecrets, getVotesFor, listAttachmentsFor } from "@/server/repos";
import { SecretRow } from "@/components/PostCard";
import { EmptyState, Card } from "@/components/ui";
import { SecretComposer } from "@/components/SecretComposer";
import { Ted } from "@/components/Ted";
import { RailSlot } from "@/components/RailSlot";

export const dynamic = "force-dynamic";

export default async function SecretsPage() {
  const viewer = await getCurrentUser();
  const res = await listSecrets(30, 0, "new");
  const [votes, attachments] = await Promise.all([
    getVotesFor(viewer?.$id ?? null, "secret", res.rows.map((s) => s.$id)),
    listAttachmentsFor("secret", res.rows.map((s) => s.$id)),
  ]);

  return (
    <div>
      <div className="flex items-center gap-3.5">
        <Ted variant="secret" size={46} />
        <div>
          <h1 className="text-page-title text-tx-strong">Secrets</h1>
          <p className="text-[14.5px] text-tx-body mt-0.5">Anonymous. Be honest, not cruel.</p>
        </div>
      </div>
      <div className="mb-[18px]" />

      <div className="mb-[18px]">
        <SecretComposer isLoggedIn={!!viewer} />
      </div>

      <Card className="overflow-hidden">
        {res.rows.length === 0 ? (
          <EmptyState mascot="secret" title="Nothing here yet. Be the first." body="Say the honest thing. Nobody will know it was you." />
        ) : (
          res.rows.map((s) => (
            <SecretRow key={s.$id} secret={s} vote={votes.get(s.$id) ?? null} attachments={attachments.get(s.$id) ?? []} />
          ))
        )}
      </Card>

      <RailSlot>
        <Card className="p-4">
          <h2 className="font-semibold text-tx-strong text-[14px] mb-3">Ground rules</h2>
          <p className="text-[14px] leading-[21px] text-tx-body">
            No names, no targets, no doxxing. Reports are reviewed by moderators, and admins can see who posted what — so keep it honest, not cruel.
          </p>
        </Card>
        <Card className="p-4">
          <h2 className="font-semibold text-tx-strong text-[14px] mb-3">Why anonymous?</h2>
          <p className="text-[14px] leading-[21px] text-tx-body">
            Some things are easier to say when nobody can tie them to you. Replies stay anonymous too.
          </p>
        </Card>
      </RailSlot>
    </div>
  );
}
