import { Skeleton } from "@/components/ui";
import { Ted } from "@/components/Ted";

export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="flex flex-col gap-3">
      <div className="flex justify-center py-4">
        <Ted variant="thinking" size={52} />
      </div>
      <Skeleton className="h-[120px] rounded-card" />
      <Skeleton className="h-[120px] rounded-card" />
      <Skeleton className="h-[120px] rounded-card" />
    </div>
  );
}
