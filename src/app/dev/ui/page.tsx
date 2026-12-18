import { notFound } from "next/navigation";
import type { Users, Posts, Secrets, Communities, CollabTasks } from "@/server/generated/appwrite/types";
import { PostRow, SecretRow } from "@/components/PostCard";
import { CommentThread, type CommentNode } from "@/components/Comments";
import { CollabTasks as CollabTasksCard } from "@/components/CollabTasks";
import { ViewableImage } from "@/components/ImageViewer";
import { Avatar } from "@/components/Avatar";
import { Badge, Card, ChipButton, Field, FlairLabel, PrimaryButton, RoleBadge, Spinner, VerifiedBadge, inputCls } from "@/components/ui";
import { UploadProgress } from "@/components/AttachmentPicker";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";

/**
 * Dev-only UI playground: real components with fixture data, no database.
 * UI contributors run `npm run dev` with dummy env values and open /dev/ui.
 * Hidden in production.
 */
const now = new Date().toISOString();

const author = {
  $id: "u-fixture-1",
  username: "ama_devs",
  display_name: "Ama Serwaa",
  avatar_url: "",
  bio: "Final year CS. Building campus tools.",
  skills: ["Next.js", "Supabase"],
  role: "user",
  is_founder: false,
  is_usted_verified: true,
  flair_level: "L300",
  flair_dept: "CS",
  is_open_to_collab: true,
  looking_for: "A designer for my FYP app",
  follower_count: 128,
  post_count: 14,
  shipped_count: 3,
  upvotes_received: 57,
  comments_count: 42,
  $createdAt: now,
} as unknown as Users;

const community = {
  $id: "c-fixture-1",
  slug: "webdev",
  name: "Web Development",
  color: "#7cb4ff",
  member_count: 240,
} as unknown as Communities;

const projectPost = {
  $id: "p-fixture-1",
  author_id: author.$id,
  community_id: community.$id,
  type: "project",
  title: "Built a shuttle tracker for campus (live, needs Android testers)",
  body: "Buses report their location every 10 seconds and students can see where the next shuttle is instead of guessing at the station. Works on web now; need help testing on low-end Android phones before I call it done.",
  tech_stack: ["Next.js", "Supabase", "Tailwind"],
  repo_url: "https://github.com/ama_devs/shuttle-tracker",
  live_url: "https://shuttle.example.com",
  link_url: "",
  looking_for: "Android testing help",
  collab_intent: "seeking_teammates",
  compensation: "paid",
  is_open_to_collab: true,
  status: "in_progress",
  upvotes: 24,
  comment_count: 6,
  is_removed: false,
  $createdAt: now,
} as unknown as Posts;

const discussionPost = {
  ...projectPost,
  $id: "p-fixture-2",
  type: "discussion",
  title: "Why is the syllabus 10 years behind?",
  body: "We learn technologies the industry retired two refresh cycles ago, then graduate into tools nobody taught us. Teach foundations AND the present tense — both. Is that too much to ask?",
  repo_url: "",
  live_url: "",
  looking_for: "",
  collab_intent: "none",
  compensation: "learning",
  is_open_to_collab: false,
  status: null,
  upvotes: 41,
  comment_count: 12,
} as unknown as Posts;

const secret = {
  $id: "s-fixture-1",
  author_id: author.$id,
  body: "my supervisor has not replied to my email in three weeks and defence is getting closer every day. I am supervising myself at this point.",
  upvotes: 18,
  comment_count: 4,
  is_removed: false,
  $createdAt: now,
} as unknown as Secrets;

const tasks = [
  { $id: "t1", post_id: projectPost.$id, title: "Test on a low-end Android phone", claimed_by: "", claimed_by_username: "", status: "open", $createdAt: now },
  { $id: "t2", post_id: projectPost.$id, title: "Review the map view edge cases", claimed_by: "u-fixture-2", claimed_by_username: "kofi_backend", status: "claimed", $createdAt: now },
  { $id: "t3", post_id: projectPost.$id, title: "Landing page copy pass", claimed_by: "u-fixture-3", claimed_by_username: "ama_shipping", status: "done", $createdAt: now },
] as unknown as CollabTasks[];

const comments: CommentNode[] = [
  {
    id: "c-fixture-1",
    body: "This is exactly the problem. The foundation matters, but so does knowing what tools teams actually use now.",
    authorUsername: "ama_devs",
    authorAvatarUrl: null,
    isAnonymous: false,
    isOp: true,
    isMine: false,
    isAdmin: false,
    isFounder: false,
    isVerified: true,
    flairLevel: "L300",
    flairDept: "CS",
    saved: false,
    editedAt: null,
    aliasName: null,
    aliasColorIndex: 0,
    score: 8,
    vote: 1,
    createdAt: now,
    children: [
      {
        id: "c-fixture-2",
        body: "Agreed — and the fix is not scrapping theory, it is connecting it to current practice.",
        authorUsername: "kofi_backend",
        authorAvatarUrl: null,
        isAnonymous: false,
        isOp: false,
        isMine: false,
        isAdmin: false,
        isFounder: false,
        isVerified: false,
        flairLevel: "L400",
        flairDept: "IT",
        saved: false,
        editedAt: null,
        aliasName: null,
    aliasColorIndex: 0,
        score: 3,
        vote: null,
        createdAt: now,
        children: [],
      },
    ],
  },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="font-mono text-[11px] tracking-[0.08em] text-tx-meta uppercase mb-3">{title}</h2>
      {children}
    </section>
  );
}

export default function DevUiPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <div>
      <h1 className="text-page-title text-tx-strong">UI playground</h1>
      <p className="text-[14.5px] text-tx-body mt-1 mb-2 max-w-[62ch]">
        Real components, fixture data, no database. UI contributors: build and polish here with
        dummy env values — no Appwrite project needed. Everything below is fake data.
      </p>

      <Section title="Identity row (avatar · name · badges · flair)">
        <Card className="p-4 flex items-center gap-3 flex-wrap">
          <Avatar username={author.username} url={author.avatar_url} size={44} />
          <span className="flex-1 min-w-[180px]">
            <span className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-tx-strong text-[16px]">{author.display_name}</span>
              <RoleBadge isFounder />
              <RoleBadge isAdmin />
              <VerifiedBadge />
              <Badge variant="neutral">BOT</Badge>
              <FlairLabel level={author.flair_level} dept={author.flair_dept} />
            </span>
            <span className="block font-mono text-[12px] text-tx-meta mt-0.5">@{author.username} · Joined December 2026</span>
          </span>
          <Spinner size={18} className="text-accent" />
        </Card>
      </Section>

      <Section title="Post rows">
        <Card className="overflow-hidden">
          <PostRow post={projectPost} author={author} community={community} vote={1} isLoggedIn viewerId="someone-else" />
          <PostRow post={discussionPost} author={author} community={community} vote={null} isLoggedIn viewerId="someone-else" />
        </Card>
      </Section>

      <Section title="Secret rows (anonymous · author-visible variant)">
        <Card className="overflow-hidden">
          <SecretRow secret={secret} vote={1} isLoggedIn viewerId="someone-else" />
          <SecretRow secret={secret} vote={null} isLoggedIn isOwnSecret />
        </Card>
      </Section>

      <Section title="Collab tasks">
        <CollabTasksCard postId={projectPost.$id} initialTasks={tasks} isAuthor={false} isLoggedIn viewerId="someone-else" />
      </Section>

      <Section title="Comments">
        <CommentThread tree={comments} total={2} targetId={discussionPost.$id} targetType="post" isLoggedIn viewerIsAdmin />
      </Section>

      <Section title="Images (click to view full screen)">
        <div className="grid grid-cols-2 gap-3">
          {["ustedev-playground-a", "ustedev-playground-b"].map((seed) => (
            <div key={seed} className="aspect-[16/10] overflow-hidden rounded-[10px] border border-line-input bg-raised">
              <ViewableImage src={`https://picsum.photos/seed/${seed}/900/560`} alt={seed} caption={seed} />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Controls">
        <Card className="p-5 flex flex-col gap-4">
          <div className="flex items-center gap-3 flex-wrap">
            <PrimaryButton>Primary action</PrimaryButton>
            <ChipButton active>Chip active</ChipButton>
            <ChipButton>Chip</ChipButton>
            <button type="button" className="inline-flex items-center gap-1.5 px-3 py-[5px] rounded-btn border border-line-input text-[13.5px] text-tx-body hover:text-tx-primary min-h-[36px] transition-colors duration-state">
              <Icon name="plus" size={14} /> Secondary
            </button>
            <span className="inline-flex items-center gap-2 text-tx-meta">
              <Spinner size={16} className="text-accent" /> Working…
            </span>
          </div>
          <Field label="Example field" htmlFor="pg-field" helper="Helper text goes here.">
            <input id="pg-field" placeholder="Type here" className={inputCls} />
          </Field>
          <UploadProgress pct={47} />
          <div className="flex gap-2 flex-wrap">
            <Badge variant="shipped">shipped</Badge>
            <Badge variant="collab">open to collab</Badge>
            <Badge variant="secret">secret</Badge>
            <Badge variant="info">in progress</Badge>
            <Badge variant="neutral">Open</Badge>
          </div>
        </Card>
      </Section>
    </div>
  );
}
