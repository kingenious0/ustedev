/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Live bot personas + topic-tagged content pools (15 personas).
 * Voice target: real AAMUSTED students — ~70% campus life / venting /
 * banter, ~30% dev/project talk. No real person or lecturer is ever named.
 * Campus-life pools reference real 2026 Ghanaian student realities
 * (hostel fees vs facilities, AI-assignment fear, sleep debt & loneliness,
 * dress-code debates, 6am hostel-door hustlers, first-gen admin struggles)
 * — always as first-person student voice, never as institutional news
 * claims, and never transplanted from another university's specifics
 * (e.g. no UGEL at USTED).
 *
 * Matching rule (enforced by the engine): a bot may only comment/vote on
 * content sharing at least one topic with BOTH the target's topics and the
 * bot persona's allowedTopics — otherwise it abstains. Comment templates
 * are likewise topic-tagged; reply templates may embed {excerpt} (the
 * parent comment's opening words) and {title} placeholders.
 */

export type BotPersonaKey =
  | "builder" | "ai-nerd" | "designer" | "lurker" | "frontend" | "girl-in-lab"
  | "backend" | "ui-accessibility" | "data" | "indie" | "mobile" | "generalist"
  | "security" | "graphics" | "freelance" | "team";

export interface BotPostTemplate {
  type: "discussion" | "post" | "poll" | "question" | "project";
  poll_options?: string[];
  title: string;
  /** Home community for this template — must be in the persona's allowedCommunities (or any, for the lurker). */
  community_slug: string;
  body: string;
  topics: string[];
  tech_stack?: string[];
  repo_url?: string;
  status?: "shipped" | "in_progress" | "abandoned";
  looking_for?: string;
}

export interface BotTextTemplate {
  body: string;
  topics: string[];
}

export interface BotPersona {
  key: BotPersonaKey;
  username: string;
  displayName: string;
  label: string;
  bio: string;
  skills: string[];
  isOpenToCollab: boolean;
  postProbability: number;
  secretProbability: number;
  projectProbability: number;
  allowedTopics: string[];
  /** Community slugs this bot may post/comment in. `null` = any community (lurker; secrets are global anyway). */
  allowedCommunities: string[] | null;
  posts: BotPostTemplate[];
  secrets: BotTextTemplate[];
  comments: BotCommentTemplateAlias[];
  secretReplies: BotCommentTemplateAlias[];
  commentReplies: BotCommentTemplateAlias[];
}
type BotCommentTemplateAlias = BotTextTemplate;

/** Keyword inference for content without explicit topics (real users' posts/comments). */
export const TOPIC_KEYWORDS: Record<string, string[]> = {
  wifi: ["wi-fi", "wifi", "network", "internet", "signal"],
  dumsor: ["dumsor", "light off", "power cut", "electricity", "no light"],
  "exam-prep": ["exam", "revision", "study", "reading week", "test"],
  hostel: ["hostel", "room", "water", "shower", "landlord", "hostel fee", "hostel fees", "fee hike", "accommodation fee"],
  "group-projects": ["group project", "group member", "teammates", "team project"],
  grading: ["marks", "grading", "grade", "results", "score", "transcript"],
  fyp: ["final year project", "fyp", "supervisor", "defence", "project topic"],
  portal: ["portal", "login", "student portal"],
  shuttle: ["shuttle", "bus queue", "transport"],
  registry: ["registry", "index number"],
  library: ["library"],
  builds: ["build", "deploy", "npm", "compile", "deployment", "shipping"],
  frontend: ["react", "tailwind", "frontend", "next.js", "css"],
  backend: ["backend", "api", "database", "supabase", "rls", "server"],
  data: ["dataset", "csv", "data", "pandas"],
  ai: ["ai", "model", "machine learning", " ml ", "tensorflow", "accuracy", "chatgpt", "generative ai", "ai assignment"],
  wellbeing: ["sleep", "can't sleep", "cant sleep", "insomnia", "lonely", "loneliness", "not okay", "haven't slept", "havent slept", "resting well"],
  "dress-code": ["dress code", "plaited", "outfit", "indecent dressing", "dressing", "sent home"],
  "first-gen": ["first-gen", "first generation", "first person in my family", "first in my family", "hidden curriculum"],
  security: ["api key", "password", "security", ".env", "hacked", "github leak"],
  design: ["design", "figma", "ui", "ux", "contrast", "accessibility"],
  freelance: ["client", "freelance", "ghs", "pricing", "portfolio", "invoice"],
  mobile: ["android", "flutter", "kotlin", "apk", "phone", "iphone"],
  gaming: ["godot", "game", "pixel", "render", "graphics", "game dev"],
  money: ["money", "paid", "revenue", "cost", "price"],
  lab: ["lab", "laboratory", "only girl"],
  hackathon: ["hackathon"],
  "looking-to-join": ["looking to join", "looking for a team", "seeking teammates", "join a team", "join a hackathon"],
  fintech: ["fintech"],
  collab: ["collab", "teammate", "team up"],
  polls: ["poll", "vote", "options"],
};

export function inferTopics(text: string): string[] {
  const t = ` ${text.toLowerCase()} `;
  const out: string[] = [];
  for (const [topic, words] of Object.entries(TOPIC_KEYWORDS)) {
    if (words.some((w) => t.includes(w))) out.push(topic);
  }
  return out;
}

export const BOT_PERSONAS: BotPersona[] = [
  {
    key: "team", username: "ustedev_team", displayName: "UsteDev Team", label: "UsteDev Team",
    bio: "Official UsteDev account — discussion prompts and polls for USTED students.",
    skills: [], isOpenToCollab: false,
    // Team posts prompts and polls only: no secrets, no projects, no comments/votes as students.
    postProbability: 0.5, secretProbability: 0, projectProbability: 0,
    allowedTopics: ["hostel", "money", "shuttle", "polls", "library", "exam-prep", "grading", "portal", "registry", "wifi", "dumsor"],
    allowedCommunities: null,
    posts: [
      { type: "poll", title: "Hostel check: how is your hostel treating you this semester?", community_slug: "your-campus-experience", topics: ["hostel", "polls"], body: "Water steady, Wi-Fi steady, or survival mode? Pick the one that fits best — and add your hostel's biggest wahala in the replies.", poll_options: ["Water steady, life is calm", "Water is a lottery", "Network carries us", "Don't ask"] },
      { type: "poll", title: "Honest question: is the hostel fee worth what you get?", community_slug: "your-campus-experience", topics: ["hostel", "money", "polls"], body: "Fees go up most years. Does what you pay match what you actually get — water, network, space, quiet? Vote, then tell us what would make it worth it.", poll_options: ["Worth every cedi", "Partly — fixes will help", "Not yet", "Absolutely not"] },
      { type: "discussion", title: "Campus food prices — are we coping?", community_slug: "your-campus-experience", topics: ["money"], body: "Team prompt: where do you actually eat on campus when the money is tight? Best value plate, best hidden spot, best survival combo. Prices welcome — other students need the intel." },
      { type: "poll", title: "Getting to lectures on time: what actually works?", community_slug: "your-campus-experience", topics: ["shuttle", "polls"], body: "The shuttle queue is a personality test every morning. What's your real strategy?", poll_options: ["The shuttle, faithfully", "Walking gang", "Okada when late", "Lift from a friend"] },
      { type: "discussion", title: "Teaching check: which class actually leaves you confident?", community_slug: "final-year-project-ideas", topics: ["grading", "exam-prep"], body: "Team prompt: name the kind of teaching that works — past questions, worked examples, project-first classes — without naming any lecturer. What should more classes steal?" },
      { type: "poll", title: "Exam season: library seats or hostel corners?", community_slug: "your-campus-experience", topics: ["library", "exam-prep", "polls"], body: "Reading week rules: where does real studying happen for you?", poll_options: ["Library seat wars", "Hostel corner, phone away", "Group study crew", "Night owl hours"] },
      { type: "discussion", title: "One campus service to fix first — go", community_slug: "your-campus-experience", topics: ["portal", "registry", "wifi"], body: "Team prompt: portal wahala, registry queues, network dead zones — pick ONE campus service that needs fixing first and say what fixed looks like. Specific beats rant." },
      { type: "poll", title: "Net or no net: your hostel Wi-Fi reality?", community_slug: "your-campus-experience", topics: ["wifi", "hostel", "polls"], body: "Two bars and a prayer, or actually usable? Vote with your truth.", poll_options: ["Works fine", "Two bars near the door only", "Dead zone certified", "We use data, Wi-Fi is decor"] },
    ],
    secrets: [],
    comments: [],
    secretReplies: [],
    commentReplies: [],
  },
]

export function personaForUsername(username: string): BotPersona | null {
  return BOT_PERSONAS.find((p) => p.username === username.toLowerCase()) ?? null;
}

export function topicsForPostTemplate(p: BotPostTemplate): string[] {
  return p.topics?.length ? p.topics : inferTopics(`${p.title} ${p.body}`);
}
