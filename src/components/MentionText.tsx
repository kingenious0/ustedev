import Link from "next/link";
import { splitMentions } from "@/lib/mentions";

/** Renders text with @mentions as amber links to profiles. No pills/backgrounds. */
export function MentionText({ text, className }: { text: string; className?: string }) {
  const parts = splitMentions(text);
  return (
    <span className={className}>
      {parts.map((part, i) =>
        part.type === "mention" ? (
          <Link
            key={i}
            href={`/u/${part.username}`}
            className="text-accent hover:underline transition-colors duration-state"
            onClick={(e) => e.stopPropagation()}
          >
            {part.value}
          </Link>
        ) : (
          <span key={i}>{part.value}</span>
        ),
      )}
    </span>
  );
}
