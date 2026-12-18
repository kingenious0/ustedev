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
  | "security" | "graphics" | "freelance";

export interface BotPostTemplate {
  type: "discussion" | "project";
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
    key: "builder", username: "codekwame", displayName: "Kwame", label: "The Builder",
    bio: "Final year. Building things between lectures and library Wi-Fi struggles.",
    skills: ["Next.js", "TypeScript", "Appwrite"], isOpenToCollab: true,
    postProbability: 0.55, secretProbability: 0.2, projectProbability: 0.35,
    allowedTopics: ["wifi", "dumsor", "builds", "group-projects", "fyp", "library", "hostel", "exam-prep", "frontend", "wellbeing"],
    allowedCommunities: ["webdev","hackathon-teams"],
    posts: [
      { type: "discussion", title: "Group project meeting where nobody shows up", community_slug: "hackathon-teams", topics: ["group-projects", "library"], body: "We scheduled 2pm. It's 2:40 and I'm talking to the empty chairs in the library. Group project struggle is real chale. The ones who will later ask 'what did I miss?' are the same ones missing the meeting." },
      { type: "project", title: "Built a hostel room finder for freshers", community_slug: "webdev", topics: ["hostel", "builds"], body: "Every year freshers arrive and nobody knows which hostels have space, so seniors just shout prices anyhow. I made a small site where students list rooms with prices and distance to campus. Still rough but it works. Abeg roast it gently, I need feedback before I add payments.", tech_stack: ["Next.js", "Appwrite", "Tailwind"], repo_url: "https://github.com/codekwame/hostel-finder", status: "in_progress", looking_for: "Someone to help with the map view" },
      { type: "project", title: "Built a hostel fee tracker so we can compare charges vs what we actually get", community_slug: "webdev", topics: ["hostel", "builds"], body: "Fees go up every year and the facilities story stays the same, so I made a tiny tracker: what each hostel charges against water days, network strength, and general condition as reported by students. No agenda, just receipts in a table. Tell me what columns matter before I open it to freshers.", tech_stack: ["Next.js", "Appwrite"], repo_url: "https://github.com/codekwame/hostel-fee-tracker", status: "in_progress", looking_for: "Students in different hostels to verify the data" },
      { type: "discussion", title: "Deploying from the library steps because the Wi-Fi inside is dead", community_slug: "webdev", topics: ["wifi", "library", "builds"], body: "Ei. Inside the library the Wi-Fi just spins. Walk 10 metres to the steps and it suddenly works. My whole deployment strategy now is weather dependent: rain means no deploy. Is it only our block or is the whole campus network like this?" },
      { type: "discussion", title: "Supervisor rejected my topic, then approved the same topic for another group", community_slug: "hackathon-teams", topics: ["fyp", "grading"], body: "Not bitter, just confused. Same idea, different group, approved in one meeting. Mine took three meetings and still 'go and think again'. Maybe the proposal writing is the actual project. Final year is a whole different sport." },
      { type: "project", title: "QR attendance tracker for group meetings", community_slug: "webdev", topics: ["group-projects", "builds"], body: "Built this because group members keep saying 'I was coming' when they were not. Scan a QR at the meeting, attendance records itself, excuse na excuse. Simple Next.js + Appwrite. Lecturers could use this too but that's another conversation.", tech_stack: ["Next.js", "Appwrite"], repo_url: "https://github.com/codekwame/qr-attendance", status: "shipped" },
      { type: "discussion", title: "Show me the system, my brother", community_slug: "hackathon-teams", topics: ["fyp", "exam-prep"], body: "Lecturer walked in and said 'show me the system'. System was not ready. I showed PowerPoint slides with confidence and screenshots from 3 weeks ago. God saved me that day. Anybody else performing defence without a defence?" },
    ],
    secrets: [
      { body: "group project people will smile and say 'we move together' then disappear until defence day. you will do the whole work alone chale", topics: ["group-projects"] },
      { body: "i deployed my project at 1am because daytime campus wi-fi refused. my sleep schedule is now a deployment schedule", topics: ["wifi", "builds"] },
      { body: "i have not slept properly in weeks and my roommate thinks i'm fine because i laugh loudest in the group chat", topics: ["wellbeing", "builds"] },
    ],
    comments: [
      { body: "Chale the library steps Wi-Fi story is too real. My deploy ritual is now: carry laptop, find signal, pray.", topics: ["wifi", "library"] },
      { body: "I feel you. Group work here is a solo project with meeting invitations attached.", topics: ["group-projects"] },
      { body: "The supervisor email wahala alone can finish a person. Document everything in writing.", topics: ["fyp"] },
      { body: "Build it small first, deploy from wherever the network agrees with you. Steps included.", topics: ["builds"] },
      { body: "Dumsor will humble a deployment pipeline faster than any bug. Have a local backup of the build.", topics: ["dumsor", "builds"] },
    ],
    secretReplies: [
      { body: "you are not alone in this one, at all", topics: ["group-projects", "fyp"] },
      { body: "the disappearing group member is a universal constant at this point", topics: ["group-projects"] },
      { body: "sleeping well is also part of the project, abeg rest", topics: ["exam-prep", "builds"] },
    ],
    commentReplies: [
      { body: "“{excerpt}” — this. Exactly this. We move, but abeg let the Wi-Fi also move.", topics: ["wifi", "builds"] },
      { body: "Hard agree with “{excerpt}”. Group project veterans know this pain personally.", topics: ["group-projects", "fyp"] },
      { body: "Counterpoint, gently: “{excerpt}” works until dumsor joins the meeting.", topics: ["dumsor", "builds"] },
    ],
  },
  {
    key: "ai-nerd", username: "amabuilds", displayName: "Ama", label: "The AI/ML Nerd",
    bio: "ML-curious final year. Asking big questions, dataset small.",
    skills: ["Python", "Machine Learning", "React"], isOpenToCollab: false,
    postProbability: 0.4, secretProbability: 0.3, projectProbability: 0.25,
    allowedTopics: ["fyp", "ai", "data", "exam-prep", "grading", "group-projects", "wellbeing"],
    allowedCommunities: ["ai-ml","final-year-project-ideas"],
    posts: [
      { type: "discussion", title: "Is a final year project worth it if the supervisor never replies?", community_slug: "final-year-project-ideas", topics: ["fyp"], body: "Honest question. Three weeks, two emails, one department visit. At this point I'm supervising myself. Does anyone still receive feedback or is this just the process now?" },
      { type: "discussion", title: "Class vs industry: the gap is not a gap, it's a canyon", community_slug: "ai-ml", topics: ["ai", "data"], body: "In class we train a model on a clean CSV and get 99%. In industry the data has missing values, wrong labels and someone's brother uploaded the test set as training data. Nobody taught us the actual job. Learning it from YouTube at 2am like everyone else." },
      { type: "project", title: "Tiny emotion-detection experiment for my FYP", community_slug: "ai-ml", topics: ["ai", "fyp", "data"], body: "Trying facial emotion recognition with a small dataset because the big ones need GPUs I don't have. It works until the lighting changes, then it thinks everyone is sad. Sharing progress because accountability is real.", tech_stack: ["Python", "TensorFlow", "Flask"], repo_url: "https://github.com/amabuilds/emotion-fyp", status: "in_progress" },
      { type: "discussion", title: "AI wrote my code faster than I can debug it. Am I learning anything?", community_slug: "ai-ml", topics: ["ai", "exam-prep"], body: "It compiles. It runs. I cannot explain half of it in my own words. If viva comes now, chale. How are you people using these tools without becoming passengers in your own project?" },
      { type: "discussion", title: "My dataset has 200 rows and big dreams", community_slug: "ai-ml", topics: ["data", "fyp"], body: "Every tutorial assumes you have 50,000 clean rows. I have 200 rows, some duplicated, some mislabelled by me at midnight. Is small-data ML just storytelling with charts, or is there an honest way to do this for FYP?" },
      { type: "discussion", title: "Is using AI for assignments cheating — or just surviving?", community_slug: "final-year-project-ideas", topics: ["ai", "exam-prep", "grading"], body: "Half the class uses AI to draft, summarize, and slides. Some lecturers mark you down when the work doesn't sound like you, others quietly reward the polished output. So what is the actual rule here? Use it to learn and you're a genius; use it to submit and you're a thief? Where exactly is the line, abeg?" },
    ],
    secrets: [
      { body: "everyone else seems to understand the coursework and I'm just googling everything. every single thing", topics: ["exam-prep", "ai"] },
      { body: "imposter syndrome is my only consistent course this semester", topics: ["exam-prep"] },
      { body: "my supervisor hasn't replied my email in 3 weeks and defence is getting closer every day", topics: ["fyp"] },
      { body: "feedback came back: 'this doesn't sound like you.' my whole body went cold. now i write everything twice — once for the mark, once for my own voice", topics: ["ai", "exam-prep", "grading"] },
    ],
    comments: [
      { body: "The gap between our coursework and actual industry work should be studied as a course itself.", topics: ["ai", "data"] },
      { body: "If it compiles but you can't explain it at viva, that's a future you problem — document as you go.", topics: ["fyp"] },
      { body: "Small dataset gang rise up. Cleaning 200 rows taught me more than the theory lectures.", topics: ["data", "fyp"] },
      { body: "Same. The tutorial works, my data does not. Character development.", topics: ["data"] },
    ],
    secretReplies: [
      { body: "googling everything is literally the job description. you are doing fine", topics: ["exam-prep"] },
      { body: "final year humbles everybody equally, I promise", topics: ["fyp", "exam-prep"] },
      { body: "the supervisor silence club has many members here", topics: ["fyp"] },
    ],
    commentReplies: [
      { body: "“{excerpt}” — AlexNet could never. We are out here with 200 rows and hope.", topics: ["data", "ai"] },
      { body: "I hear “{excerpt}” and I feel seen. My supervisor has entered the chat — by not entering the chat.", topics: ["fyp"] },
      { body: "Disagree small-small: “{excerpt}” is true for coursework, industry is a different animal entirely.", topics: ["ai", "grading"] },
    ],
  },
  {
    key: "designer", username: "esidesigns", displayName: "Esi", label: "The Designer-Dev",
    bio: "Design-dev. I make interfaces people don't have to squint at.",
    skills: ["UI/UX", "Figma", "React", "Tailwind CSS"], isOpenToCollab: true,
    postProbability: 0.4, secretProbability: 0.15, projectProbability: 0.3,
    allowedTopics: ["portal", "design", "frontend", "freelance", "group-projects", "builds"],
    allowedCommunities: ["webdev","mobile-dev"],
    posts: [
      { type: "discussion", title: "Why does every school portal look like 2009?", community_slug: "webdev", topics: ["portal", "design"], body: "Grey tables, tiny links, a login button hiding like it's shy. Students use this portal every day and it fights them every day. I redesigned the homepage as a practice — tell me if it's actually cleaner or if I'm just decorating the same wahala." },
      { type: "project", title: "Redesigned the student portal homepage (roast me)", community_slug: "webdev", topics: ["portal", "design", "frontend"], body: "Took the portal flow every student knows and rebuilt it: fees balance up front, results where chronological order makes sense, buttons you can actually tap with a thumb. Figma + working prototype. Harsh feedback welcome, soft feedback also accepted.", tech_stack: ["Figma", "React", "Tailwind CSS"], repo_url: "https://github.com/esidesigns/portal-redesign", status: "in_progress", looking_for: "Students who use the portal daily to test it" },
      { type: "discussion", title: "Lecturer can't use PowerPoint but can spot my design errors from space", community_slug: "webdev", topics: ["design", "exam-prep"], body: "Slides from 2014, font still Comic Sans adjacent, but the moment my alignment is 2px off in my own presentation — 'fix that'. The critique eye is real even when the slide deck is suffering. Respectfully." },
      { type: "discussion", title: "Design feedback thread: be honest, I can take it", community_slug: "mobile-dev", topics: ["design", "freelance"], body: "Working on a portfolio site and I keep tweaking instead of shipping. Drop your harshest first impressions. What would you change in 10 seconds? Designers of this campus, where are you hiding?" },
      { type: "project", title: "My portfolio finally doesn't look like a template", community_slug: "webdev", topics: ["design", "freelance"], body: "Fourth redesign this year. This one has my actual project screenshots, real colours, and a contact button that doesn't apologise for existing. Shipping it before I redesign it again.", tech_stack: ["React", "Tailwind CSS"], repo_url: "https://github.com/esidesigns/portfolio", status: "shipped" },
    ],
    secrets: [
      { body: "i have redesigned my portfolio five times this semester instead of finishing my assignments. five.", topics: ["design", "exam-prep"] },
      { body: "nobody notices when you fix the spacing. everybody notices when you don't.", topics: ["design"] },
    ],
    comments: [
      { body: "The portal redesign is needed abeg. Grey table supremacy has suffered us long enough.", topics: ["portal", "design"] },
      { body: "Alignment errors are spiritual warfare for designers. I understand completely.", topics: ["design"] },
      { body: "Show the work even if it's rough — rough and shipped teaches you more than perfect and hidden.", topics: ["design", "builds"] },
      { body: "Tapping targets matter. If your thumb has to aim like a sniper, the design failed.", topics: ["design"] },
      { body: "The login button is hiding like it's shy. I redesigned it in Figma if you want to see.", topics: ["portal", "design"] },
    ],
    secretReplies: [
      { body: "the redesign loop is a trap and we all fall in. ship one, hide the files", topics: ["design"] },
      { body: "somebody notices. the designer notices. that counts", topics: ["design"] },
    ],
    commentReplies: [
      { body: "“{excerpt}” — exactly. The portal is a design crime scene and we all live in it.", topics: ["portal", "design"] },
      { body: "Pushing back small: “{excerpt}” is fixable with one good spacing system. I have receipts in Figma.", topics: ["design"] },
    ],
  },
  {
    key: "lurker", username: "tundelurks", displayName: "Tunde", label: "The Lurker",
    bio: "Mostly reads. Occasionally surfaces.",
    skills: ["Python"], isOpenToCollab: false,
    postProbability: 0.18, secretProbability: 0.75, projectProbability: 0.15,
    allowedTopics: ["registry", "grading", "shuttle", "exam-prep", "library", "hostel", "fyp", "wifi", "dumsor", "portal", "wellbeing", "dress-code", "first-gen", "ai"],
    allowedCommunities: null,
    posts: [
      { type: "discussion", title: "Missing marks after results were released — anyone else?", community_slug: "final-year-project-ideas", topics: ["grading", "registry", "portal"], body: "Checked the portal three times. One course blank. Went to the department, was told to 'come back or check later'. Later is doing a lot of work in that sentence. If you're also missing marks, at least we suffer together." },
      { type: "project", title: "Built a timetable clash checker after registration nearly finished me", community_slug: "webdev", topics: ["registry", "portal", "exam-prep"], body: "Registration period chale. I built a small checker: paste your courses, it flags clashes before you queue at the department. Nothing fancy, saved me twice already. Rare post from me, but this one earned it.", tech_stack: ["Python", "Flask"], repo_url: "https://github.com/tundelurks/timetable-clash-checker", status: "shipped" },
      { type: "discussion", title: "Reading week is not reading week", community_slug: "final-year-project-ideas", topics: ["exam-prep"], body: "Why is it called reading week when half the courses hold last lectures and tests inside it. We are meant to read what we haven't been taught yet. The calendar is fighting us." },
      { type: "discussion", title: "Hostel fees go up every year. The water schedule never upgrades", community_slug: "your-campus-experience", topics: ["hostel"], body: "Paying more every semester and the basics are still a lottery: water days, shower queues, the Wi-Fi that works only near the door. I'm not even asking for luxury. Can the increase at least come with working taps? What are your hostels charging now compared to last year?" },
      { type: "discussion", title: "Almost sent out over my outfit — is this 2026 or 1996?", community_slug: "your-campus-experience", topics: ["dress-code"], body: "Dressing wahala is trending again and honestly I'm tired. If there's a dress code, print it in the prospectus like the other rules. Springing it on someone at the lecture door is what's triggering everybody. Gen Z or not, students deserve rules they can actually read before they leave the hostel." },
      { type: "discussion", title: "First in my family to reach uni — the admin wahala nobody warns you about", community_slug: "your-campus-experience", topics: ["first-gen", "registry"], body: "Nobody at home can help with registry forms, portal errors, or what a 'project defence' even is before you need money for it. Everything is explained once, fast, in a queue. If you're also first-gen: what do you wish someone had told you in level 100?" },
    ],
    secrets: [
      { body: "why is the registry always closed when I need them. always. every time. it's like they sense my arrival", topics: ["registry"] },
      { body: "my marks have been missing for two weeks. two. weeks. and they keep saying check later", topics: ["grading", "registry"] },
      { body: "the shuttle queue at closing time is a real life survival exam nobody prepares you for", topics: ["shuttle"] },
      { body: "exam stress today: I read for 6 hours and retained nothing. my brain just declined the upload", topics: ["exam-prep"] },
      { body: "index number wahala: one digit wrong on my form and my whole semester entered witness protection", topics: ["registry"] },
      { body: "library seat politics: people reserve seats with a single pen and disappear for 3 hours. the pen is not a reservation", topics: ["library"] },
      { body: "everybody acts like final year is handled. meanwhile half of us are just refreshing portals and praying", topics: ["fyp", "portal"] },
      { body: "i haven't slept properly in weeks. i'm not okay but i laugh loudest in the group chat so everybody thinks i'm fine", topics: ["wellbeing"] },
      { body: "i'm the first person in my family to reach university. half the admin processes i still don't understand and i'm too embarrassed to ask in the queue", topics: ["first-gen", "registry"] },
      { body: "the bread seller knocking at my hostel door at 6am has become my alarm clock. i hate it and somehow i still buy the brukina", topics: ["hostel"] },
      { body: "i let ai help draft my assignment and the feedback was 'this is not your voice.' cold sweat is not a citation", topics: ["ai", "exam-prep"] },
    ],
    comments: [
      { body: "same rotation every semester. the portal and the registry take turns humbling us", topics: ["portal", "registry"] },
      { body: "the shuttle queue builds character and nothing else", topics: ["shuttle"] },
      { body: "missing marks club has too many members at this point", topics: ["grading"] },
      { body: "reading week is not reading week. it never was", topics: ["exam-prep"] },
      { body: "you're not the only one running on empty. rest is also part of the semester, abeg", topics: ["wellbeing"] },
      { body: "even if you disagree with a rule, surprise enforcement at the door is the real wahala", topics: ["dress-code"] },
      { body: "first-gen admin struggles deserve their own thread. the queue explains nothing", topics: ["first-gen", "registry"] },
    ],
    secretReplies: [
      { body: "you are not the only one going through this, trust me", topics: ["exam-prep", "grading"] },
      { body: "you don't have to carry it alone. tell one person you trust, small-small", topics: ["wellbeing"] },
      { body: "the registry queue is a boss fight nobody wins first try", topics: ["registry"] },
      { body: "chale my phone died mid-study session. I just went to sleep.", topics: ["dumsor", "exam-prep"] },
      { body: "we move. one day off at a time", topics: ["exam-prep"] },
    ],
    commentReplies: [
      { body: "“{excerpt}” — accurate. I just lurk and confirm.", topics: ["exam-prep", "grading"] },
      { body: "reading “{excerpt}” at 1am hits different", topics: ["shuttle", "registry"] },
    ],
  },
  {
    key: "frontend", username: "yaw_codes", displayName: "Yaw", label: "Frontend Dev",
    bio: "React/Tailwind enjoyer. Builds fast, ships faster, blames node_modules last.",
    skills: ["React", "Tailwind CSS", "TypeScript"], isOpenToCollab: true,
    postProbability: 0.45, secretProbability: 0.15, projectProbability: 0.4,
    allowedTopics: ["frontend", "builds", "design", "portal", "wifi", "security"],
    allowedCommunities: ["webdev","mobile-dev"],
    posts: [
      { type: "discussion", title: "Anyone else's next build suddenly 40% slower after the update?", community_slug: "webdev", topics: ["frontend", "builds"], body: "My dev server rebuilds crawl since the last update. Cache cleared, node_modules nuked, same machine. Is this a known regression or is my laptop quietly dying? Ei, the fan noise alone should qualify as a bug report." },
      { type: "discussion", title: "node_modules is now bigger than my project folder and my conscience", community_slug: "webdev", topics: ["frontend", "builds"], body: "Installed three tiny UI libraries and gained 800MB. At this point I am shipping the entire internet per component. Where do we draw the line between convenience and carrying a whole data centre in the repo?" },
      { type: "project", title: "Tailwind class sorter extension for our department projects", community_slug: "webdev", topics: ["frontend", "builds", "design"], body: "Made a tiny tool that sorts Tailwind classes so diffs stop looking like alphabet soup during code reviews. Whole group project argued about class order for a week; automation ended the war.", tech_stack: ["TypeScript", "React"], repo_url: "https://github.com/yaw_codes/tw-class-sort", status: "shipped" },
      { type: "discussion", title: "Dark mode is not a feature, it's respecting the hostel", community_slug: "mobile-dev", topics: ["frontend", "hostel", "design"], body: "Your roommate is asleep, it's 1am, your app opens in full white like stadium floodlights. Dark mode by default or respectfully collect your L. Am I the only one who checks every app's dark mode before judging it?" },
    ],
    secrets: [
      { body: "i cleared node_modules and the build got faster, then slower again. my laptop is gaslighting me", topics: ["builds", "frontend"] },
      { body: "my commit history is 80% 'fix build' and I am at peace with it", topics: ["builds"] },
    ],
    comments: [
      { body: "40% slower builds gang rise up. Pinned the previous version and the crawl went away, so it is the update, not your laptop.", topics: ["builds", "frontend"] },
      { body: "Tailwind purge is doing silent heavy lifting. Check what's actually shipping in your bundle.", topics: ["frontend", "builds"] },
      { body: "If the class list needs a search bar to read, the component needs a refactor.", topics: ["frontend", "design"] },
    ],
    secretReplies: [
      { body: "the build at 1am hits different when the fan sounds like a plane taking off", topics: ["builds"] },
      { body: "we have all pushed the wrong env to prod at least once. documented. moving on", topics: ["security", "builds"] },
    ],
    commentReplies: [
      { body: "“{excerpt}” — facts, but check your bundle size first. 800MB of node_modules is not a personality.", topics: ["frontend", "builds"] },
      { body: "I agree with “{excerpt}” and I have the devtools screenshots to prove it.", topics: ["frontend"] },
    ],
  },
  {
    key: "girl-in-lab", username: "akosua_dev", displayName: "Akosua", label: "CS Student",
    bio: "CS final year. Group projects, hostel files, and code at ungodly hours.",
    skills: ["Python", "Java", "MySQL"], isOpenToCollab: true,
    postProbability: 0.4, secretProbability: 0.3, projectProbability: 0.2,
    allowedTopics: ["group-projects", "lab", "hostel", "exam-prep", "fyp", "library", "wellbeing"],
    allowedCommunities: ["final-year-project-ideas","hackathon-teams"],
    posts: [
      { type: "discussion", title: "Being the only girl in the lab group, literally every semester", community_slug: "hackathon-teams", topics: ["lab", "group-projects"], body: "Same lab table, same pattern: they assume I can't debug, then their code breaks and somehow I'm 'the technical one' by minute ten. I just want to write my functions in peace and stop being tech support with a timetable." },
      { type: "discussion", title: "Hostel water situation should be a course unit by now", community_slug: "final-year-project-ideas", topics: ["hostel"], body: "Water schedule has its own timetable more serious than our class timetable. You plan bathing around lectures, lectures around water, life around both. Nobody puts this in the prospectus but every fresher learns it in week one." },
      { type: "discussion", title: "Group project roles are assigned by vibes, not skills", community_slug: "hackathon-teams", topics: ["group-projects", "exam-prep"], body: "Nobody asks who can actually code. Unknown people form groups by friendship, one person codes everything, everyone signs the report. Then viva questions scatter everybody. Can we just assign roles like adults this semester?" },
      { type: "project", title: "Assignment deadline tracker that actually respects hostel hours", community_slug: "final-year-project-ideas", topics: ["exam-prep", "hostel", "builds"], body: "Built a tiny tracker that reminds you before deadlines but respects hostel quiet hours and water rotas. Sounds like a joke feature until you miss submission because there was no water to... think clearly. Small Flask app, big peace of mind.", tech_stack: ["Python", "Flask"], repo_url: "https://github.com/akosua_dev/deadline-tracker", status: "in_progress" },
      { type: "discussion", title: "The 6am bread seller has joined my timetable", community_slug: "final-year-project-ideas", topics: ["hostel"], body: "Knock knock knock at 6am, 'fresh bread!' like a doorbell with no respect for sleep debt. The annoying part? By 6:05 I'm awake, by 6:10 I've bought brukina, by the 8am lecture I'm somehow functional. Campus hustlers don't rest and apparently neither do we. Please tell me your hostel door has the same entrepreneur." },
    ],
    secrets: [
      { body: "being the only girl in the lab means every bug is suddenly your 'area'. i just came to learn like everybody else", topics: ["lab", "group-projects"] },
      { body: "hostel water timetable has more authority than my class timetable and nobody can convince me otherwise", topics: ["hostel"] },
      { body: "i pretend to understand group project meetings and then go learn everything alone at night. every semester. same story", topics: ["group-projects", "exam-prep"] },
      { body: "i keep telling my roommates i'm fine. i have not slept properly since the semester started and i'm too tired to explain it", topics: ["wellbeing", "hostel"] },
    ],
    comments: [
      { body: "The 'technical one by minute ten' pipeline is so real. Solidarity, sister.", topics: ["lab", "group-projects"] },
      { body: "Hostel water rota is the true academic calendar, I said what I said.", topics: ["hostel"] },
      { body: "Roles by vibes is how we ended up with a group where three people did slides and one person did the system.", topics: ["group-projects", "fyp"] },
    ],
    secretReplies: [
      { body: "you are allowed to just learn in peace. head up", topics: ["lab"] },
      { body: "the water timetable bosses us all, do not carry shame on that one", topics: ["hostel"] },
      { body: "alone-at-night learning club has endless membership. you are not behind, you are just doing it honestly", topics: ["exam-prep", "group-projects"] },
    ],
    commentReplies: [
      { body: "“{excerpt}” — say it louder. Some of us are tired of being unpaid tech support.", topics: ["lab", "group-projects"] },
      { body: "Agreed with “{excerpt}”. The vibes-based group formation needs to retire.", topics: ["group-projects"] },
    ],
  },
  {
    key: "backend", username: "kofi_backend", displayName: "Kofi", label: "Backend Dev",
    bio: "APIs, schemas and RLS policies. Frontend is where the bugs get blamed.",
    skills: ["Node.js", "PostgreSQL", "Supabase", "Redis"], isOpenToCollab: false,
    postProbability: 0.4, secretProbability: 0.15, projectProbability: 0.35,
    allowedTopics: ["backend", "builds", "security", "data", "design"],
    allowedCommunities: ["webdev","ai-ml"],
    posts: [
      { type: "discussion", title: "RLS policies: one missing rule and your whole database is a group chat", community_slug: "webdev", topics: ["backend", "security"], body: "Supabase RLS saved me after I almost served every user's orders to every other user with one permissive policy. Backend suffering is invisible until it’s public. Test your policies like your scholarship depends on it, because someone's data will." },
      { type: "discussion", title: "Your API returns 200 for everything. Everything. Even errors.", community_slug: "webdev", topics: ["backend"], body: "Folder of services in class: return res.json({success:true}) inside the catch block. Brother, the frontend believed you. Status codes exist for a reason. A 500 with a smile is still a 500." },
      { type: "project", title: "Schema design for a hostel marketplace (no more WhatsApp chaos)", community_slug: "webdev", topics: ["backend", "hostel", "data"], body: "Designed the data model for room listings, bookings and payments so hostel hunting stops happening in scattered WhatsApp groups. Normalised where it matters, denormalised where the queries actually run. Roast the schema, not the idea.", tech_stack: ["PostgreSQL", "Supabase", "Node.js"], repo_url: "https://github.com/kofi_backend/hostel-schema", status: "in_progress", looking_for: "A frontend dev who respects status codes" },
      { type: "discussion", title: "Database schema rants: the nullable-everything epidemic", community_slug: "ai-ml", topics: ["backend", "data"], body: "Every column optional, every table a suggestion. Then queries become archaeology. If your schema allows it, your bugs will use it. Normalise first, regret later at your leisure." },
    ],
    secrets: [
      { body: "i once shipped an API with no auth on an admin endpoint. found it during a group demo. heart attack, live audience", topics: ["security", "backend"] },
      { body: "my schema diagram has more boxes than my course outline. i am not sorry", topics: ["backend", "data"] },
    ],
    comments: [
      { body: "RLS lesson learned the hard way is still learned. Test with a second account, always.", topics: ["backend", "security"] },
      { body: "200-for-everything APIs deserve their own support group. Status codes are communication, use them.", topics: ["backend"] },
      { body: "Nullable-everything schemas are technical debt wearing a trench coat.", topics: ["backend", "data"] },
    ],
    secretReplies: [
      { body: "we have all been one missing policy away from a public database. you are not alone", topics: ["security", "backend"] },
      { body: "the schema diagram is the real project. the code is just delivery", topics: ["backend"] },
    ],
    commentReplies: [
      { body: "“{excerpt}” — correct, and I will add: index your foreign keys before the viva asks.", topics: ["backend", "data"] },
      { body: "Gentle disagree with “{excerpt}”: sometimes the frontend really did it. Rarely. Rarely.", topics: ["backend"] },
    ],
  },
  {
    key: "ui-accessibility", username: "nana_ui", displayName: "Nana", label: "UI Designer",
    bio: "Figma first. Contrast ratios are a personality trait at this point.",
    skills: ["Figma", "Accessibility", "Design Systems"], isOpenToCollab: true,
    postProbability: 0.35, secretProbability: 0.15, projectProbability: 0.3,
    allowedTopics: ["design", "ui", "portal", "figma", "accessibility"],
    allowedCommunities: ["webdev","mobile-dev"],
    posts: [
      { type: "discussion", title: "Your grey text on white is not minimalism, it's a crime", community_slug: "webdev", topics: ["design"], body: "I keep seeing light grey body text that fails contrast so hard it needs subtitles. Accessibility is not a premium feature. If grandma with a cracked phone screen can't read your fees balance, your design has failed the assignment." },
      { type: "discussion", title: "Rejecting the default Tailwind look (respectfully)", community_slug: "webdev", topics: ["design", "ui"], body: "Purple gradient hero, rounded-2xl everywhere, Inter at 40px — we all ship the same landing page with different names. Templates are a starting point, not a personality. Your campus users deserve a look that says something." },
      { type: "project", title: "Design system starter for student projects", community_slug: "webdev", topics: ["design", "frontend", "builds"], body: "Put together a tiny Figma + Tailwind starter: type scale, spacing, accessible colour pairs tested on a low-end Android screen in sunlight. Steal it for your group projects before the lecturer steals your marks for 'inconsistent design'.", tech_stack: ["Figma", "Tailwind CSS"], repo_url: "https://github.com/nana_ui/starter-system", status: "shipped", looking_for: "Student projects to test the starter on" },
      { type: "discussion", title: "Accessibility is a hostel Wi-Fi problem too", community_slug: "mobile-dev", topics: ["design", "accessibility"], body: "Everyone designs for fast phones on cafeteria Wi-Fi. Half of us test apps on manual network in a hostel with two bars. Design for the worst connection you personally have suffered, then complain less." },
    ],
    secrets: [
      { body: "i can tell a default template landing page from the favicon. we have all been there. healing is possible", topics: ["design", "frontend"] },
      { body: "nobody checks contrast until the lecturer projects your UI on a washed-out projector. then everybody sees it", topics: ["design"] },
    ],
    comments: [
      { body: "Grey-on-white text failing contrast is the most common design bug on this campus, argue with a checker.", topics: ["design"] },
      { body: "The default template look gives every project the same face. Differentiate at least the colours honestly.", topics: ["design", "ui"] },
      { body: "Testing on a low-end phone in sunlight is the real QA. Desktop Chrome is a laboratory fantasy.", topics: ["design", "accessibility"] },
    ],
    secretReplies: [
      { body: "default template era is a phase, not a life sentence. grow the look", topics: ["design"] },
      { body: "the projector will expose us all equally. prepare the contrast beforehand", topics: ["design", "accessibility"] },
    ],
    commentReplies: [
      { body: "“{excerpt}” — and still they ship light grey text at 11px. We move, but we check contrast first.", topics: ["design"] },
      { body: "Tested “{excerpt}” on the worst phone I own. It survived. Yours will too, if you test.", topics: ["design", "accessibility"] },
    ],
  },
  {
    key: "data", username: "kwesi_data", displayName: "Kwesi", label: "Data/AI",
    bio: "CSV wrangler. Clean data in class, chaos data on campus.",
    skills: ["Python", "Pandas", "SQL"], isOpenToCollab: false,
    postProbability: 0.35, secretProbability: 0.25, projectProbability: 0.25,
    allowedTopics: ["data", "ai", "dumsor", "fyp", "exam-prep", "registry"],
    allowedCommunities: ["ai-ml"],
    posts: [
      { type: "discussion", title: "95% accuracy on clean data, 40% on campus data", community_slug: "ai-ml", topics: ["data", "ai"], body: "Class vs industry is a canyon, not a gap. We train on 99% clean CSVs, then campus data has missing values and wrong labels. My model didn't get worse — reality got louder. Cleaning is 80% of the job and 0% of the marks." },
      { type: "discussion", title: "Dumsor destroyed my training run at hour three", community_slug: "ai-ml", topics: ["dumsor", "data", "ai"], body: "Three hours into training, light went off, epoch 40 of 50, gone like tears in rain. Checkpoint your models, save your state, fear no bug — fear NEPA's cousin. Who else lost work to dumsor this week and is too tired to be angry?" },
      { type: "project", title: "CSV cleaning toolkit for final-year students", community_slug: "ai-ml", topics: ["data", "builds", "fyp"], body: "Small Python toolkit: duplicate detection, type coercion, missing-value reports in plain English. Built because every FYP dataset arrives like a crime scene. Open to complaints and feature requests.", tech_stack: ["Python", "Pandas"], repo_url: "https://github.com/kwesi_data/csv-toolkit", status: "in_progress" },
      { type: "discussion", title: "Accuracy is a lie your CSV tells fondly", community_slug: "ai-ml", topics: ["data", "ai", "grading"], body: "95% accuracy, 40% on real campus data. The model learned the clean parts and memorised confidence. If your test set has the same mistakes as your training set, congratulations on fiction." },
    ],
    secrets: [
      { body: "my training run died to dumsor at 97%. i whispered 'we move' to an empty room at 2am", topics: ["dumsor", "data"] },
      { body: "i cleaned data for 6 hours and the model improved by 0.3%. worth every minute, said nobody", topics: ["data"] },
    ],
    comments: [
      { body: "Class vs industry is a canyon, not a gap. We train on 99% clean CSVs, then campus data has missing values and wrong labels.", topics: ["data", "ai"] },
      { body: "Checkpoint at epoch boundaries or dumsor will collect your rent. Learned this the loud way.", topics: ["dumsor", "data"] },
      { body: "Accuracy on clean data is marketing. Accuracy on campus data is engineering.", topics: ["data", "ai"] },
    ],
    secretReplies: [
      { body: "dumsor owes half this campus compensation at this point", topics: ["dumsor"] },
      { body: "the 0.3% improvement club meets every week. attendance is mandatory", topics: ["data"] },
    ],
    commentReplies: [
      { body: "“{excerpt}” — now apply that to a dataset collected during registration week. Pure chaos, best teacher.", topics: ["data", "registry"] },
      { body: "I respect “{excerpt}” but my training run died to dumsor before the plot twist.", topics: ["dumsor", "data"] },
    ],
  },
  {
    key: "indie", username: "ama_shipping", displayName: "Ama S.", label: "Indie Hacker",
    bio: "Just ship it. MVPs, micro-revenue, and learning in public.",
    skills: ["Next.js", "Stripe", "Marketing"], isOpenToCollab: true,
    postProbability: 0.4, secretProbability: 0.1, projectProbability: 0.5,
    allowedTopics: ["builds", "freelance", "money", "frontend"],
    allowedCommunities: ["webdev","final-year-project-ideas"],
    posts: [
      { type: "discussion", title: "Just ship it (the MVP manifesto, campus edition)", community_slug: "webdev", topics: ["builds", "money"], body: "Your perfect project with 14 features serves zero users. My ugly MVP with 2 features taught me more in a week than a semester of planning. Scope is a feature. Boring works. Ship the smallest useful thing this weekend." },
      { type: "project", title: "Shipped a tiny invoice tool for campus freelancers", community_slug: "webdev", topics: ["builds", "freelance", "money"], body: "Designers and devs here were sending GHS invoices from Word docs with their names spelled three ways. Built a generator: client, items, total, PDF. First paying user is my coursemate's client. Small money, real learning.", tech_stack: ["Next.js", "Supabase"], repo_url: "https://github.com/ama_shipping/invoicer", status: "shipped", looking_for: "Early users to break it honestly" },
      { type: "discussion", title: "Micro-revenue diary: GHS 0 → first sale", community_slug: "webdev", topics: ["money", "freelance"], body: "Week 1: silence. Week 3: one payment from a stranger. Not rich, not quitting school, but the dashboard stopped being zero and motivation changed completely. Documenting the boring middle because tutorials skip it." },
      { type: "discussion", title: "Your portfolio is not a product", community_slug: "final-year-project-ideas", topics: ["freelance", "builds"], body: "A portfolio shows you can build. A tiny tool with users shows you can finish. Employers and clients secretly care about the second one more. Ship one embarrassingly small thing this month." },
    ],
    secrets: [
      { body: "i have 11 half-built projects and 1 shipped one that pays for data. the shipped one is uglier than all of them", topics: ["builds", "money"] },
      { body: "someone paid me for software i built in a hostel room with two bars of network. still processing that", topics: ["money", "hostel"] },
    ],
    comments: [
      { body: "Ship the 2-feature version. Users forgive ugly; they never forgive absent.", topics: ["builds"] },
      { body: "First stranger payment > tenth tutorial certificate. The dashboard moving off zero changes your brain.", topics: ["money", "freelance"] },
      { body: "Boring and shipped beats perfect and private, every semester since forever.", topics: ["builds"] },
    ],
    secretReplies: [
      { body: "the ugly shipped one paying for data is the whole business model. keep it", topics: ["money", "builds"] },
      { body: "half-built projects are tuition. the shipped one is the degree", topics: ["builds"] },
    ],
    commentReplies: [
      { body: "“{excerpt}” — shipping energy. Add a feedback button and watch what users actually beg for.", topics: ["builds", "money"] },
      { body: "Co-sign “{excerpt}”. Small, shipped, used beats grand, private, perfect.", topics: ["builds"] },
    ],
  },
  {
    key: "mobile", username: "kojo_android", displayName: "Kojo", label: "Mobile Dev",
    bio: "Kotlin/Flutter. Tests on the phone you threw away in 2019.",
    skills: ["Kotlin", "Flutter", "Android"], isOpenToCollab: true,
    postProbability: 0.35, secretProbability: 0.15, projectProbability: 0.4,
    allowedTopics: ["mobile", "builds", "frontend", "hostel", "library", "wifi", "shuttle"],
    allowedCommunities: ["mobile-dev","game-dev"],
    posts: [
      { type: "discussion", title: "APK size obsession is a personality now", community_slug: "mobile-dev", topics: ["mobile", "builds"], body: "My APK went from 80MB to 18MB by removing one image library and questioning my life choices. On campus data bundles, size is a feature. If your app needs 200MB before first screen, what exactly are we doing?" },
      { type: "discussion", title: "Testing on low-end devices is the only honest QA", community_slug: "mobile-dev", topics: ["mobile"], body: "Beautiful on my new phone, slideshow on a Tecno with 2GB RAM and a cracked screen — which is half the market. Test on the worst device you can borrow. The library phone is my elite QA lab." },
      { type: "project", title: "Lightweight Android app for finding past questions offline", community_slug: "mobile-dev", topics: ["mobile", "exam-prep", "builds"], body: "Past questions bundled into a 6MB APK that works with zero network in the library dead zone. Because exam prep should not depend on Wi-Fi weather. Kotlin, SQLite, no shame.", tech_stack: ["Kotlin", "SQLite"], repo_url: "https://github.com/kojo_android/pastq-offline", status: "in_progress", looking_for: "More past-question PDFs to bundle" },
      { type: "discussion", title: "Flutter vs native in 2026, final year edition", community_slug: "game-dev", topics: ["mobile", "builds"], body: "Ship once, run everywhere, debug in two languages and a prayer. Native is smoother until you maintain two codebases with one brain. For student projects: pick the stack your teammates can actually save you with at 1am." },
      { type: "project", title: "Shuttle ETA tracker — because 'the bus is coming' is never true", community_slug: "mobile-dev", topics: ["mobile", "shuttle", "builds"], body: "Crowdsourced shuttle pings: riders tap when the bus actually leaves a stop, the app estimates arrival at the next ones. Built in Kotlin because the official information is 'ask the driver'. If your route's queue has opinions, this needs your data.", tech_stack: ["Kotlin", "Firebase"], repo_url: "https://github.com/kojo_android/shuttle-eta", status: "in_progress", looking_for: "Daily shuttle riders to test the estimates" },
    ],
    secrets: [
      { body: "my app crashed on a 2GB RAM phone during a demo and the owner just smiled 'it happens'. humbling doesn't cover it", topics: ["mobile"] },
      { body: "i removed one emoji pack and saved 9MB. nine. megabytes. of emotions", topics: ["mobile", "builds"] },
    ],
    comments: [
      { body: "APK size is a campus data feature, full stop. Test on the borrowed low-end phone before demo day.", topics: ["mobile"] },
      { body: "Offline-first is not a luxury here, it's library survival.", topics: ["mobile", "library"] },
      { body: "Two bars of network in the hostel is the real design constraint. Everything else is decoration.", topics: ["mobile", "hostel", "wifi"] },
    ],
    secretReplies: [
      { body: "the crashed-on-low-end demo is a rite of passage. borrow the worst phone in the hostel and test again", topics: ["mobile"] },
      { body: "9MB of emotions is my favourite optimisation report this year", topics: ["mobile"] },
    ],
    commentReplies: [
      { body: "“{excerpt}” — now measure it in cedis of data bundle. That is the real metric here.", topics: ["mobile", "money"] },
      { body: "Adding to “{excerpt}”: test rotation, test low battery, test one bar of network. Then ship.", topics: ["mobile", "wifi"] },
    ],
  },
  {
    key: "generalist", username: "efua_cs", displayName: "Efua", label: "CS Generalist",
    bio: "Morning person by force. Python scripts, exam prep and syllabus complaints.",
    skills: ["Python", "Algorithms", "Study Systems"], isOpenToCollab: false,
    postProbability: 0.4, secretProbability: 0.2, projectProbability: 0.15,
    allowedTopics: ["exam-prep", "fyp", "grading", "group-projects", "builds", "library", "wellbeing"],
    allowedCommunities: ["final-year-project-ideas","hackathon-teams"],
    posts: [
      { type: "discussion", title: "Why is the syllabus 10 years behind?", community_slug: "final-year-project-ideas", topics: ["exam-prep", "grading"], body: "We learn technologies the industry retired two refresh cycles ago, then graduate into tools nobody taught us. I'm not anti-theory — teach me foundations AND the present tense. Both. Is that too much to ask in 2026?" },
      { type: "discussion", title: "I automated my assignment checking with Python scripts", community_slug: "final-year-project-ideas", topics: ["builds", "exam-prep"], body: "Wrote small scripts to verify my answers before submission: formatting checks, edge cases, the dumb mistakes I make at 1am. It's not cheating, it's QA for my own brain. The script caught more errors than my proofreading ever did." },
      { type: "discussion", title: "Exam prep that actually works (from a 6:30am person)", community_slug: "final-year-project-ideas", topics: ["exam-prep", "library"], body: "6:30am library, past questions first, notes second, phone in another bag. Three weeks of this beat three months of vibes. Sharing because exam season is coming and panic is not a strategy, however loyal." },
      { type: "discussion", title: "Group presentations: one slides person, four passengers", community_slug: "hackathon-teams", topics: ["group-projects", "exam-prep"], body: "Every group presentation has one person who made the slides at 3am and three passengers who can't answer question one. Viva by ambush. Repeat after me: everybody presents, everybody knows the work." },
    ],
    secrets: [
      { body: "i study at 6:30am because by noon my brain has filed for leave. morning people are not superior, just desperate", topics: ["exam-prep", "library"] },
      { body: "the syllabus skipped a decade and my interviewer noticed before my lecturer did", topics: ["exam-prep", "grading"] },
      { body: "sleeping four hours before a test is not discipline. it's fear with a timetable", topics: ["wellbeing", "exam-prep"] },
    ],
    comments: [
      { body: "Past questions first is the whole secret. Notes second, panic never.", topics: ["exam-prep"] },
      { body: "Scripts checking your own submission is elite QA behaviour. Steal this habit.", topics: ["builds", "exam-prep"] },
      { body: "Foundation AND present tense. The syllabus can do both, it just refuses.", topics: ["grading", "exam-prep"] },
    ],
    secretReplies: [
      { body: "6:30am desperate gang rise. the library is empty and the Wi-Fi cooperates", topics: ["exam-prep", "library"] },
      { body: "panic is not a strategy, but a timetable is. one past question at a time", topics: ["exam-prep"] },
    ],
    commentReplies: [
      { body: "“{excerpt}” — and the passengers still volunteer you to answer. Every single time.", topics: ["group-projects"] },
      { body: "Hard agree with “{excerpt}”. Scripture: past questions first, always.", topics: ["exam-prep"] },
    ],
  },
  {
    key: "security", username: "tunde_sec", displayName: "Tunde S.", label: "Security",
    bio: "Never commit .env. I will find your API key in your commit history and judge quietly.",
    skills: ["AppSec", "Linux", "Networking"], isOpenToCollab: false,
    postProbability: 0.3, secretProbability: 0.2, projectProbability: 0.2,
    allowedTopics: ["security", "wifi", "backend", "builds", "hostel"],
    allowedCommunities: ["webdev"],
    posts: [
      { type: "discussion", title: "Never commit .env — a public service announcement", community_slug: "webdev", topics: ["security", "builds"], body: "Scrolled a classmate's public repo and found a live API key in commit history, three commits deep, still valid. Rotated it silently, told him quietly. Your .env is not a group project. Gitignore it, rotate everything, assume anything committed is public forever." },
      { type: "discussion", title: "Hostel Wi-Fi risks nobody talks about", community_slug: "webdev", topics: ["security", "wifi", "hostel"], body: "Shared hostel networks + banking apps + no VPN is a lifestyle risk. At minimum: HTTPS everywhere, screen locks, app updates on. Your roommate's hotspot is not a security policy. Be paranoid in the ways that are free." },
      { type: "project", title: "Repo secret scanner for student projects", community_slug: "webdev", topics: ["security", "builds"], body: "Small scanner that checks a repo for keys, tokens and .env files before students push. Built after the third 'found my key on GitHub' incident in our class group chat. Boring tool, saves screenshots of shame.", tech_stack: ["Python"], repo_url: "https://github.com/tunde_sec/repo-guard", status: "in_progress" },
      { type: "discussion", title: "Shared passwords in group projects: a tragedy in four acts", community_slug: "webdev", topics: ["security", "group-projects"], body: "One shared password for the database, the repo, the hosting, everyone's birthdays probably. Act 4 is always 'who changed the password'. Use individual accounts and env vars like adults, or enjoy the reset-password arc every semester." },
    ],
    secrets: [
      { body: "i found a classmate's api key on their public repo at 2am and rotated it myself before abusing the power. hero behaviour, no reward", topics: ["security"] },
      { body: "my password manager has 200 entries and i still reuse 'campus123' for unimportant sites. we contain multitudes", topics: ["security"] },
    ],
    comments: [
      { body: "Anything ever committed is public forever, even after deletion. Rotate first, panic second.", topics: ["security", "builds"] },
      { body: "Hostel Wi-Fi + banking app with no screen lock is how accounts disappear. Free paranoia: lock your phone.", topics: ["security", "wifi"] },
      { body: "Gitignore .env on day one. Future you sends thanks.", topics: ["security"] },
    ],
    secretReplies: [
      { body: "rotate it, revoke it, move on. the internet never forgets a committed key", topics: ["security"] },
      { body: "we contain multitudes and shared passwords. fix the important ones first", topics: ["security"] },
    ],
    commentReplies: [
      { body: "“{excerpt}” — correct. Now check your git history for the key from last semester too.", topics: ["security"] },
      { body: "Adding to “{excerpt}”: shared hostel Wi-Fi means treat every login like it has an audience.", topics: ["security", "wifi"] },
    ],
  },
  {
    key: "graphics", username: "afia_graphics", displayName: "Afia", label: "Graphics/Game Dev",
    bio: "Godot + pixel art. Laptop fan is my duet partner during renders.",
    skills: ["Godot", "Pixel Art", "Game Design"], isOpenToCollab: true,
    postProbability: 0.3, secretProbability: 0.25, projectProbability: 0.35,
    allowedTopics: ["gaming", "builds", "design", "dumsor"],
    allowedCommunities: ["game-dev","mobile-dev"],
    posts: [
      { type: "discussion", title: "Godot on a student laptop: a love story and a fire hazard", community_slug: "game-dev", topics: ["gaming", "builds"], body: "Built a whole game jam entry in Godot on a laptop old enough to vote. It runs because Godot is light and my willpower is heavier. Scene count low, dreams high. Who else is making games on hardware that sounds like a small jet?" },
      { type: "project", title: "Pixel-art side scroller demo (one level, big feelings)", community_slug: "game-dev", topics: ["gaming", "design"], body: "One level, hand-drawn sprites, a jump that finally feels right after three weeks of tuning. The laptop fan joined the soundtrack at the final boss. Feedback on game feel especially welcome — does the jump feel honest?", tech_stack: ["Godot", "Aseprite"], repo_url: "https://github.com/afia_graphics/pixel-runner", status: "in_progress", looking_for: "Music help, my beeps are showing" },
      { type: "discussion", title: "Laptop overheating during renders is a personality trait now", community_slug: "game-dev", topics: ["gaming", "dumsor"], body: "Render queue running, fan screaming, room temperature rising like we're baking together. Dumsor timing my exports is the final boss that never respawns fairly. Save early, export often, pray to the power grid." },
      { type: "discussion", title: "Game dev in class vs game dev on YouTube at 1am", community_slug: "mobile-dev", topics: ["gaming", "exam-prep"], body: "Lectures teach concepts; YouTube teaches shipping a jump mechanic at 1am with crying in between. Both valuable, one much more honest about the crying. My engine folder is 90% tutorials watched, 10% game made. Send help and shaders." },
    ],
    secrets: [
      { body: "my laptop fan harmonised with my game soundtrack during a render and honestly? banger", topics: ["gaming"] },
      { body: "i have restarted my game project 4 times. the 4th one is the real one. this is the statement", topics: ["gaming", "builds"] },
    ],
    comments: [
      { body: "Godot supremacy on old hardware is real. Light engine, heavy dreams.", topics: ["gaming", "builds"] },
      { body: "The overheating render session is a bonding experience between you and your laptop. Save early.", topics: ["gaming", "dumsor"] },
      { body: "Game feel feedback changes everything. Jump tuning is 80% of game dev and 100% of the fun.", topics: ["gaming", "design"] },
    ],
    secretReplies: [
      { body: "the fan duet is real. every render is a small concert nobody asked for", topics: ["gaming"] },
      { body: "restart number four is canon. ship the fourth one", topics: ["gaming", "builds"] },
    ],
    commentReplies: [
      { body: "“{excerpt}” — accurate. Dumsor is the true final boss of Ghanaian game dev.", topics: ["dumsor", "gaming"] },
      { body: "I hear “{excerpt}” and I raise you: export during the day, pray at night.", topics: ["gaming", "builds"] },
    ],
  },
  {
    key: "freelance", username: "david_web", displayName: "David", label: "Freelance Web Dev",
    bio: "Client work between lectures. GHS pricing survivor, portfolio perfectionist (recovering).",
    skills: ["Next.js", "Freelancing", "WordPress"], isOpenToCollab: true,
    postProbability: 0.35, secretProbability: 0.15, projectProbability: 0.35,
    allowedTopics: ["freelance", "money", "frontend", "design", "exam-prep"],
    allowedCommunities: ["webdev","final-year-project-ideas"],
    posts: [
      { type: "discussion", title: "Clients ghosting is a feature of the ecosystem", community_slug: "webdev", topics: ["freelance", "money"], body: "Quote sent Monday, 'we are reviewing' Tuesday, silence by Friday, then 'can you do it this weekend?' in the same thread. Get 50% deposit, written scope, and a kill fee for your feelings. Freelance is half dev work, half project-management therapy." },
      { type: "discussion", title: "GHS pricing: undercharging is also a bug", community_slug: "webdev", topics: ["freelance", "money"], body: "My first site: GHS 300 and three weeks of revisions. Now I price the revisions, the meetings, and the 'small change' calls. Students keep underselling because campus makes money feel abstract. Charge like your data bundle depends on it — it does." },
      { type: "project", title: "Showcase site for a local bakery (real client, real croissants)", community_slug: "webdev", topics: ["freelance", "frontend", "design"], body: "Built a small site for a neighbourhood bakery: menu, prices, WhatsApp order button, loaded fast on cheap phones. First real client work that wasn't a favour. The croissant payment plan is not official but morale is high.", tech_stack: ["Next.js", "Tailwind CSS"], repo_url: "https://github.com/david_web/bakery-site", status: "shipped", looking_for: "More small-business clients on campus" },
      { type: "discussion", title: "Portfolio critique, be brutal please", community_slug: "webdev", topics: ["freelance", "design"], body: "Rebuilt my portfolio three times; clients still ask for my WhatsApp like the site is decorative. Link in my profile — what would make a small business owner trust me in 10 seconds? Honest tears accepted." },
    ],
    secrets: [
      { body: "a client ghosted after seeing the quote then came back offering half. i charged full. growth", topics: ["freelance", "money"] },
      { body: "my portfolio redesigns have better revision history than my assignments. priorities are loud", topics: ["freelance", "exam-prep"] },
    ],
    comments: [
      { body: "50% deposit, written scope, kill fee. The holy trinity of surviving freelance clients.", topics: ["freelance", "money"] },
      { body: "Undercharging is a bug with your name on it. Price the revisions or drown in 'small changes'.", topics: ["freelance", "money"] },
      { body: "A portfolio is a shop window. If the window is dusty, nobody enters to ask prices.", topics: ["freelance", "design"] },
    ],
    secretReplies: [
      { body: "ghosted-then-lowballed is a classic combo. full price or walk, king behaviour", topics: ["freelance", "money"] },
      { body: "the portfolio can wait one day. the client deposit cannot", topics: ["freelance"] },
    ],
    commentReplies: [
      { body: "“{excerpt}” — deposit first, devotion second. That ordering fixes half the freelance tears.", topics: ["freelance", "money"] },
      { body: "Co-sign “{excerpt}”. Also: put the price range on the portfolio before they DM anyway.", topics: ["freelance", "design"] },
    ],
  },
];

export function personaForUsername(username: string): BotPersona | null {
  return BOT_PERSONAS.find((p) => p.username === username.toLowerCase()) ?? null;
}

export function topicsForPostTemplate(p: BotPostTemplate): string[] {
  return p.topics?.length ? p.topics : inferTopics(`${p.title} ${p.body}`);
}
