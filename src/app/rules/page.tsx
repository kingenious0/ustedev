/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { Card } from "@/components/ui";

export const metadata = { title: "Community rules" };

const RULES: { title: string; body: string }[] = [
  { title: "Talk about things, not people", body: "No accusing named individuals — no lecturer-shaming posts, no call-outs with names, handles, rooms, or anything that points at a specific person. Vent about the situation, the system, the experience. Not the person." },
  { title: "No doxxing or private information", body: "No phone numbers, hostel room numbers, index numbers, photos of private chats, or anything that identifies where someone lives or studies. If it wasn't posted publicly by its owner, it doesn't go here." },
  { title: "No leaked private images", body: "Never share private or intimate images of anyone, leaked or not. Sharing them is illegal and gets the post removed instantly." },
  { title: "No threats", body: "No threats of violence or harm, against people or property. Angry is allowed. Threats are not." },
  { title: "No hate", body: "No hate speech or attacks based on ethnicity, religion, gender, disability, or any other protected characteristic. Disagree with ideas all day; don't attack identities." },
  { title: "Be honest, not cruel", body: "Anonymous doesn't mean consequence-free. Posts that pile cruelty onto a real person will be removed and can earn strikes or a ban." },
  { title: "Projects carry your name", body: "Project posts are always published under your username — that's the trust other students build on when they claim your tasks or use your links. Everything else is anonymous unless you choose “Post as me”." },
];

export default function RulesPage() {
  return (
    <div className="max-w-[680px]">
      <h1 className="text-page-title text-tx-strong">Community rules</h1>
      <p className="text-[14.5px] text-tx-body mt-1 mb-[18px]">
        UsteDev works because students can say what they can&apos;t say in the group chat. These rules keep that honest without letting it turn cruel.
      </p>
      <div className="flex flex-col gap-3.5">
        {RULES.map((r, i) => (
          <Card key={r.title} className="p-4">
            <h2 className="font-semibold text-tx-strong text-[15px]">
              <span className="font-mono text-tx-meta mr-2">{i + 1}.</span>{r.title}
            </h2>
            <p className="text-[14px] leading-[21px] text-tx-body mt-1.5">{r.body}</p>
          </Card>
        ))}
      </div>
      <p className="text-[13.5px] text-tx-meta mt-5">
        Content that breaks these rules is hidden after enough reports and reviewed by our moderators. Repeated breaking earns strikes and can lead to a temporary ban. See the <Link href="/privacy" className="text-accent hover:brightness-110">privacy page</Link> for how identities are handled.
      </p>
    </div>
  );
}
