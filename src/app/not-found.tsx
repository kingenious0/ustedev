import Link from "next/link";
import { EmptyState } from "@/components/ui";
import { BrandLockup } from "@/components/BrandLockup";

export default function NotFound() {
  return (
    <div>
      <div className="flex justify-center pt-12">
        <BrandLockup width={260} />
      </div>
      <EmptyState
        mascot="error"
        title="This page never made it to main."
        body="The link may be wrong, or the post was removed."
        action={
          <Link href="/" className="inline-flex items-center bg-accent text-on-accent font-semibold text-[14px] px-4 py-2 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state">
            Back to feed
          </Link>
        }
      />
    </div>
  );
}
