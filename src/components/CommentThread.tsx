import Link from "next/link";
import type { Comments, Users } from "@/server/generated/appwrite/types";
import { timeAgo } from "@/lib/format";
import { Avatar } from "./Avatar";
import { ReportInline } from "./ReportInline";
import { CommentForm } from "./CommentForm";

interface Props {
  comments: Comments[];
  authors: Map<string, Users>;
  targetId: string;
  targetType: "post" | "secret";
  viewer: Users | null;
}

export function CommentThread({ comments, authors, targetId, targetType, viewer }: Props) {
  const isSecret = targetType === "secret";
  const isAdmin = viewer?.role === "admin";
  const visible = comments.filter((c) => !c.is_removed);
  return (
    <section id="comments" className="mt-xl">
      <div className="font-label text-label-sm text-text-faint mb-md">
        {visible.length} {visible.length === 1 ? "comment" : "comments"}
      </div>
      <div className="divide-y divide-border-subtle border-y border-border-subtle">
        {visible.map((c) => {
          const author = c.author_id ? authors.get(c.author_id) : null;
          const anonymous = c.is_anonymous || isSecret;
          return (
            <div key={c.$id} className={`py-md ${c.parent_id ? "pl-[28px]" : ""}`}>
              <div className="flex items-center gap-sm flex-wrap">
                {!anonymous && author && <Avatar username={author.username} url={author.avatar_url} size={20} />}
                {anonymous ? (
                  <span className="font-label text-label-md text-text-meta">
                    Anon <span className="text-text-faint">· {timeAgo(c.$createdAt)}</span>
                    {isAdmin && author && <span className="text-text-faint"> · author (visible to you only) · @{author.username}</span>}
                  </span>
                ) : author ? (
                  <>
                    <Link href={`/u/${author.username}`} className="font-label text-label-md text-text-secondary hover:text-accent transition-colors duration-state-change ease-state-change">@{author.username}</Link>
                    <span className="font-label text-label-sm text-text-faint">{timeAgo(c.$createdAt)}</span>
                  </>
                ) : (
                  <span className="font-label text-label-md text-text-faint">Anon · {timeAgo(c.$createdAt)}</span>
                )}
              </div>
              <p className="text-text-primary text-[13px] leading-[20px] whitespace-pre-wrap mt-1">{c.body}</p>
              <div className="mt-xs">
                <ReportInline targetId={c.$id} targetType="comment" />
              </div>
            </div>
          );
        })}
        {visible.length === 0 && (
          <div className="py-xl text-center">
            <p className="font-label text-label-md text-text-meta">Nothing here yet. Be the first.</p>
          </div>
        )}
      </div>
      <div className="mt-md">
        <CommentForm targetId={targetId} targetType={targetType} isSecret={isSecret} isLoggedIn={!!viewer} />
      </div>
    </section>
  );
}
