import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { listUserSaves } from "@/server/repos";
import { resolveItems } from "@/server/resolve-items";
import { PostRow, SecretRow } from "@/components/PostCard";
import { EmptyState, Card } from "@/components/ui";
import { UnsaveButton } from "@/components/SavedItems";
import { Ted } from "@/components/Ted";
import { timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = { title: "Saved items" };

export default async function SavedPage() {
  const viewer = await getCurrentUser();
  if (!viewer) redirect("/login");
  const saves = await listUserSaves(viewer.$id);
  const resolved = await resolveItems(saves.rows, viewer);
  const { postItems, secretItems, commentItems } = resolved;
  const isEmpty = postItems.length === 0 && secretItems.length === 0 && commentItems.length === 0;

  return (
    <div>
      <div className="flex items-center gap-3.5 mb-[18px]">
        <Ted state="idle" size={46} />
        <div>
          <h1 className="text-page-title text-tx-strong">Saved items</h1>
          <p className="text-[14.5px] text-tx-body mt-0.5">Posts, secrets and comments you saved. Only you can see this list.</p>
        </div>
      </div>

      {isEmpty ? (
        <EmptyState
          title="Nothing saved yet"
          body="Tap Save on any post, secret or comment and it will wait for you here."
          action={
            <Link href="/" className="inline-flex items-center bg-accent text-on-accent font-semibold text-[14px] px-4 py-2 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state">
              Browse the feed
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-6">
          {postItems.length > 0 && (
            <section>
              <h2 className="font-semibold text-tx-strong text-[15px] mb-3">Saved posts</h2>
              <Card className="overflow-hidden">
                {postItems.map((item) => <PostRow key={item.post.$id} {...item} />)}
              </Card>
            </section>
          )}
          {secretItems.length > 0 && (
            <section>
              <h2 className="font-semibold text-tx-strong text-[15px] mb-3">Saved anonymous posts</h2>
              <Card className="overflow-hidden">
                {secretItems.map((item) => <SecretRow key={item.secret.$id} {...item} />)}
              </Card>
            </section>
          )}
          {commentItems.length > 0 && (
            <section>
              <h2 className="font-semibold text-tx-strong text-[15px] mb-3">Saved comments</h2>
              <Card className="overflow-hidden divide-y divide-line">
                {commentItems.map((c) => (
                  <div key={c.commentId} className="px-4 py-3.5 flex items-start gap-3 hover:bg-row-hover transition-colors duration-state">
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-[12px] text-tx-meta">
                        {c.isAnonymous ? "Anon" : `@${c.authorUsername}`} · {timeAgo(c.createdAt)} · {c.contextLabel}
                      </p>
                      <Link href={c.href} className="block text-[14.5px] leading-[22px] text-tx-reading whitespace-pre-wrap line-clamp-3 mt-1 hover:text-tx-primary transition-colors duration-state">
                        {c.body}
                      </Link>
                    </div>
                    <UnsaveButton targetType="comment" targetId={c.commentId} />
                  </div>
                ))}
              </Card>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
