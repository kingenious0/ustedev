import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";

export default function NotFound() {
  return (
    <div>
      <EmptyState title="This page never made it to main." body="The link may be wrong, or the post was removed." />
      <div className="text-center -mt-md pb-xl">
        <Link href="/" className="font-label text-label-md text-accent hover:text-text-primary transition-colors duration-state-change ease-state-change">← back to feed</Link>
      </div>
    </div>
  );
}
