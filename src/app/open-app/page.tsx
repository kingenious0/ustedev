import Link from "next/link";
import { Card } from "@/components/ui";
import { Icon } from "@/components/icons";

export const metadata = { title: "Open the app" };

/** Landing page when the "Open in app" intent could not hand off (old installed APK). */
export default function OpenAppPage() {
  return (
    <div className="max-w-[520px]">
      <Card className="p-5">
        <h1 className="text-[20px] leading-[27px] font-semibold text-tx-strong">UsteDev didn&apos;t open?</h1>
        <p className="text-[14.5px] leading-[21px] text-tx-body mt-2">
          That usually means the app installed on this phone is older than this link. Update it once and “Open UsteDev app” will work from then on.
        </p>
        <ol className="mt-4 flex flex-col gap-2.5 text-[14px] leading-[21px] text-tx-body list-decimal pl-5">
          <li>Open the menu (☰) and tap <strong className="text-tx-primary">Download Android app</strong>.</li>
          <li>Install the update when your phone asks.</li>
          <li>Come back here and tap <strong className="text-tx-primary">Open UsteDev app</strong> again.</li>
        </ol>
        <div className="flex items-center gap-3 mt-5 flex-wrap">
          <Link href="/api/download-apk" className="inline-flex items-center gap-1.5 bg-accent text-on-accent font-semibold text-[14px] px-4 py-2.5 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state">
            <Icon name="download" size={16} /> Download the update
          </Link>
          <Link href="/" className="inline-flex items-center min-h-[44px] text-[13.5px] text-tx-meta hover:text-tx-primary transition-colors duration-state">Back to the feed</Link>
        </div>
      </Card>
    </div>
  );
}
