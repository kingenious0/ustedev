/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { Card } from "@/components/ui";

export const metadata = { title: "Privacy" };

const SECTIONS: { title: string; body: string }[] = [
  {
    title: "Your name is never shown to other students",
    body: "Posts, polls, questions and comments are anonymous by default. Other students — and our moderators in every admin screen — never see which account wrote anonymous content. The honest promise is exactly this: your name is never shown to other students unless you choose “Post as me”. We don't claim “untraceable” — no honest platform should.",
  },
  {
    title: "The sealed identity link",
    body: "To let you edit and delete your own posts, see “Your posts”, get notified about replies, and enforce rate limits and strikes fairly, the server stores a sealed link between your anonymous post and your account. It lives in separate server-only storage that students' browsers and apps can never read. It is never shown in any admin screen, report, search result, share preview, or notification.",
  },
  {
    title: "When the seal can be opened",
    body: "Only in a rare emergency, and only through a server-side script (there is no button and no admin page for it). Before it can reveal anything, the script requires a written reason and records an audit-log entry of who opened it, what they opened, and why. This exists for serious safety or legal situations — not for curiosity, not for routine moderation.",
  },
  {
    title: "Images",
    body: "Every uploaded image is re-encoded before storage, which strips EXIF and location metadata. Send a photo from any phone: the version other students see carries no GPS or device data.",
  },
  {
    title: "What we don't store with anonymous content",
    body: "We do not store IP addresses or device identifiers alongside anonymous posts and comments. Rate limits for anonymous posting are keyed to your account on our servers, never recorded on the post itself.",
  },
  {
    title: "Named content",
    body: "Projects are always posted under your username, and anything you post with “Post as me” turned on is public under your name like any normal post. Your public profile shows your projects and the things you chose to sign — never a list of your anonymous posts, comments, or counts that could reveal them.",
  },
  {
    title: "Platform logs",
    body: "Like every website, our hosting and database providers see ordinary request metadata (such as timestamps and network addresses) when you load pages. That infrastructure logging is outside the app's control, which is why we phrase the promise precisely: your name is never shown to other students.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="max-w-[680px]">
      <h1 className="text-page-title text-tx-strong">Privacy</h1>
      <p className="text-[14.5px] text-tx-body mt-1 mb-[18px]">
        Plainly, how anonymity works on UsteDev — and where its limits honestly are.
      </p>
      <div className="flex flex-col gap-3.5">
        {SECTIONS.map((s) => (
          <Card key={s.title} className="p-4">
            <h2 className="font-semibold text-tx-strong text-[15px]">{s.title}</h2>
            <p className="text-[14px] leading-[21px] text-tx-body mt-1.5">{s.body}</p>
          </Card>
        ))}
      </div>
      <p className="text-[13.5px] text-tx-meta mt-5">
        See also the <Link href="/rules" className="text-accent hover:brightness-110">community rules</Link>. Questions about privacy: reach us through the app.
      </p>
    </div>
  );
}
