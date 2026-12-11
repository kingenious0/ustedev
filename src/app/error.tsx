"use client";

import { EmptyState } from "@/components/EmptyState";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div>
      <EmptyState title="We broke something. It's on us." body="Try again. If it keeps breaking, tell an admin what you clicked." />
      <div className="text-center -mt-md pb-xl">
        <button type="button" onClick={reset} className="font-label text-label-md text-accent hover:text-text-primary transition-colors duration-state-change ease-state-change">try again</button>
      </div>
    </div>
  );
}
