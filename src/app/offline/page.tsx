import { EmptyState } from "@/components/ui";
import { RetryHomeButton } from "@/components/RetryHomeButton";

export const metadata = { title: "Offline — UsteDev" };

export default function OfflinePage() {
  return (
    <EmptyState
      mascot="thinking"
      title="You're offline"
      body="No connection right now. Your drafts and work are safe — reconnect and everything will sync back up."
      action={<RetryHomeButton />}
    />
  );
}
