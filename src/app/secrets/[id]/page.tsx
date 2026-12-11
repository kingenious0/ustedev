import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { getSecret, listComments, getUsersByIds, getVotesFor } from "@/server/repos";
import { SecretCard } from "@/components/PostCard";
import { CommentThread } from "@/components/CommentThread";

export const dynamic = "force-dynamic";

export default async function SecretDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getCurrentUser();
  const secret = await getSecret(id);
  if (!secret || secret.is_removed) notFound();
  const [commentsRes, votes] = await Promise.all([
    listComments("secret", secret.$id),
    getVotesFor(viewer?.$id ?? null, "secret", [secret.$id]),
  ]);
  const authors = await getUsersByIds(commentsRes.rows.map((c) => c.author_id ?? ""));

  return (
    <div>
      <Link href="/secrets" className="font-label text-label-md text-text-meta hover:text-accent transition-colors duration-state-change ease-state-change">← all secrets</Link>
      <div className="mt-lg border-b border-border-hairline">
        <SecretCard secret={secret} vote={votes.get(secret.$id) ?? null} showCommentsLink={false} />
      </div>
      <CommentThread comments={commentsRes.rows} authors={authors} targetId={secret.$id} targetType="secret" viewer={viewer} />
    </div>
  );
}
