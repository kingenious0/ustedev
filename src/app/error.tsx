"use client";

import { EmptyState } from "@/components/ui";
import { BrandLockup } from "@/components/BrandLockup";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div>
      <div className="flex justify-center pt-12">
        <BrandLockup width={260} />
      </div>
      <EmptyState
        mascot="error"
        title="We broke something. It's on us."
        body="Try again. If it keeps breaking, tell an admin what you clicked."
        action={
          <button type="button" onClick={reset} className="inline-flex items-center bg-accent text-on-accent font-semibold text-[14px] px-4 py-2 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state">
            Try again
          </button>
        }
      />
    </div>
  );
}
