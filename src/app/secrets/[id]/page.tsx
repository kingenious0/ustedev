import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { getSecret, listComments, getUsersByIds, getVotesFor, listAttachmentsFor, getSavesFor } from "@/server/repos";
import { SecretRow } from "@/components/PostCard";
import { CommentThread } from "@/components/Comments";
import { buildCommentTree } from "@/server/comments";
import { Card } from "@/components/ui";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function SecretDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getCurrentUser();
  const secret = await getSecret(id);
  if (!secret || secret.is_removed) notFound();
  const [commentsRes, votes, attachmentsMap, saves] = await Promise.all([
    listComments("secret", secret.$id),
    getVotesFor(viewer?.$id ?? null, "secret", [secret.$id]),
    listAttachmentsFor("secret", [secret.$id]),
    getSavesFor(viewer?.$id ?? null, "secret", [secret.$id]),
  ]);
  const authors = await getUsersByIds([secret.author_id, ...commentsRes.rows.map((c) => c.author_id ?? "")]);
  const commentVotes = await getVotesFor(viewer?.$id ?? null, "comment", commentsRes.rows.map((c) => c.$id));
  const commentSaves = await getSavesFor(viewer?.$id ?? null, "comment", commentsRes.rows.map((c) => c.$id));
  const tree = buildCommentTree(commentsRes.rows, authors, {
    isSecret: true,
    postAuthorId: secret.author_id,
    viewerIsAdmin: viewer?.role === "admin",
    viewerId: viewer?.$id ?? null,
    votes: commentVotes,
    saves: commentSaves,
  });

  return (
    <div>
      <Link href="/secrets" className="inline-flex items-center gap-1.5 text-[14px] text-tx-meta hover:text-tx-primary transition-colors duration-state min-h-[44px]">
        <Icon name="arrowLeft" size={15} /> All secrets
      </Link>
      <Card className="overflow-hidden mt-3">
        <SecretRow secret={secret} vote={votes.get(secret.$id) ?? null} attachments={attachmentsMap.get(secret.$id) ?? []} saved={saves.get(secret.$id) ?? false} isLoggedIn={!!viewer} viewerId={viewer?.$id ?? null} viewerIsAdmin={viewer?.role === "admin"} authorUsername={viewer && (viewer.$id === secret.author_id || viewer.role === "admin") ? authors.get(secret.author_id)?.username ?? null : null} showRepliesLink={false} full />
      </Card>
      <CommentThread
        tree={tree}
        total={commentsRes.rows.filter((c) => !c.is_removed).length}
        targetId={secret.$id}
        targetType="secret"
        isSecret
        isLoggedIn={!!viewer}
        viewerIsAdmin={viewer?.role === "admin"}
      />
    </div>
  );
}
