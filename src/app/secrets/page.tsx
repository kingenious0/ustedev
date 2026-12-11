import { getCurrentUser } from "@/server/auth";
import { listSecrets, getVotesFor } from "@/server/repos";
import { SecretCard } from "@/components/PostCard";
import { EmptyState } from "@/components/EmptyState";
import { InlineComposer } from "@/components/InlineComposer";

export const dynamic = "force-dynamic";

export default async function SecretsPage() {
  const viewer = await getCurrentUser();
  const res = await listSecrets(30, 0, "new");
  const votes = await getVotesFor(viewer?.$id ?? null, "secret", res.rows.map((s) => s.$id));

  return (
    <div>
      <h1 className="font-headline text-headline-lg text-text-primary">Secrets</h1>
      <p className="font-body text-body-md text-text-body mt-1">Anonymous to everyone but admins. Be honest, not cruel.</p>
      <div className="mt-lg">
        <InlineComposer isLoggedIn={!!viewer} />
      </div>
      <div className="mt-xs">
        {res.rows.length === 0 ? (
          <EmptyState title="Nothing here yet. Be the first." body="Say the honest thing." />
        ) : (
          res.rows.map((s) => <SecretCard key={s.$id} secret={s} vote={votes.get(s.$id) ?? null} />)
        )}
      </div>
    </div>
  );
}
