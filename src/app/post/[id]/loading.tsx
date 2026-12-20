import { Skeleton, Spinner } from "@/components/ui";
import { Ted } from "@/components/Ted";

/** Instant feedback when opening a post from the feed (segment Suspense boundary). */
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading post" role="status">
      <div className="flex items-center gap-3 py-2">
        <Ted state="loading" size={44} />
        <Spinner size={18} className="text-accent" />
      </div>
      <Skeleton className="h-5 w-48 mt-2" />
      <Skeleton className="h-[34px] w-2/3 mt-5" />
      <div className="mt-5 flex flex-col gap-2.5 max-w-[680px]">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-3/5" />
      </div>
      <Skeleton className="aspect-[16/10] w-full max-w-[420px] mt-6" />
      <Skeleton className="h-9 w-56 mt-6" />
      <Skeleton className="h-5 w-24 mt-10" />
      <div className="flex flex-col gap-3 mt-4">
        <Skeleton className="h-[76px] rounded-card" />
        <Skeleton className="h-[76px] rounded-card" />
      </div>
    </div>
  );
}
