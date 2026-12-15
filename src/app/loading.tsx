import { Skeleton, Spinner } from "@/components/ui";
import { Ted } from "@/components/Ted";

export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="flex flex-col gap-3" role="status">
      <div className="flex justify-center items-center gap-3 py-4">
        <Ted state="loading" size={52} />
        <Spinner size={18} className="text-accent" />
      </div>
      <Skeleton className="h-[164px] rounded-card" />
      <Skeleton className="h-[164px] rounded-card" />
      <Skeleton className="h-[164px] rounded-card" />
    </div>
  );
}
