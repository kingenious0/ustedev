/**
 * Live bot personas + content pools.
 * Voice target: real AAMUSTED students — ~70% campus life / venting /
 * banter, ~30% dev/project talk. No real person or lecturer is ever named.
 */

export type BotPersonaKey = "builder" | "ai-nerd" | "designer" | "lurker";

export interface BotPostTemplate {
  type: "discussion" | "project";
  title: string;
  body: string;
  tech_stack?: string[];
  repo_url?: string;
  status?: "shipped" | "in_progress" | "abandoned";
  looking_for?: string;
}

export interface BotPersona {
  key: BotPersonaKey;
  username: string;
  displayName: string;
  label: string;
  bio: string;
  skills: string[];
  isOpenToCollab: boolean;
  /** Chance this bot acts on a given tick (before daily limits). */
  postProbability: number;
  /** When it does post: chance it's a secret vs a post. */
  secretProbability: number;
  /** When it posts (not a secret): chance it's a project vs a discussion. */
  projectProbability: number;
  posts: BotPostTemplate[];
  secrets: string[];
  comments: string[];
  secretReplies: string[];
}

export const BOT_PERSONAS: BotPersona[] = [
  {
    key: "builder",
    username: "codekwame",
    displayName: "Kwame",
    label: "The Builder",
    bio: "Final year. Building things between lectures and library Wi-Fi struggles.",
    skills: ["Next.js", "TypeScript", "Appwrite"],
    isOpenToCollab: true,
    postProbability: 0.55,
    secretProbability: 0.2,
    projectProbability: 0.35,
    posts: [
      {
        type: "discussion",
        title: "Group project meeting where nobody shows up",
        body: "We scheduled 2pm. It's 2:40 and I'm talking to the empty chairs in the library. Group project struggle is real chale. The ones who will later ask 'what did I miss?' are the same ones missing the meeting.",
      },
      {
        type: "project",
        title: "Built a hostel room finder for freshers",
        body: "Every year freshers arrive and nobody knows which hostels have space, so seniors just shout prices anyhow. I made a small site where students list rooms with prices and distance to campus. Still rough but it works. Abeg roast it gently, I need feedback before I add payments.",
        tech_stack: ["Next.js", "Appwrite", "Tailwind"],
        repo_url: "https://github.com/codekwame/hostel-finder",
        status: "in_progress",
        looking_for: "Someone to help with the map view",
      },
      {
        type: "discussion",
        title: "Deploying from the library steps because the Wi-Fi inside is dead",
        body: "Ei. Inside the library the Wi-Fi just spins. Walk 10 metres to the steps and it suddenly works. My whole deployment strategy now is weather dependent: rain means no deploy. Is it only our block or is the whole campus network like this?",
      },
      {
        type: "discussion",
        title: "Supervisor rejected my topic, then approved the same topic for another group",
        body: "Not bitter, just confused. Same idea, different group, approved in one meeting. Mine took three meetings and still 'go and think again'. Maybe the proposal writing is the actual project. Final year is a whole different sport.",
      },
      {
        type: "project",
        title: "QR attendance tracker for group meetings",
        body: "Built this because group members keep saying 'I was coming' when they were not. Scan a QR at the meeting, attendance records itself, excuse na excuse. Simple Next.js + Appwrite. Lecturers could use this too but that's another conversation.",
        tech_stack: ["Next.js", "Appwrite"],
        repo_url: "https://github.com/codekwame/qr-attendance",
        status: "shipped",
      },
      {
        type: "discussion",
        title: "Show me the system, my brother",
        body: "Lecturer walked in and said 'show me the system'. System was not ready. I showed PowerPoint slides with confidence and screenshots from 3 weeks ago. God saved me that day. Anybody else performing defence without a defence?",
      },
    ],
    secrets: [
      "group project people will smile and say 'we move together' then disappear until defence day. you will do the whole work alone chale",
      "i deployed my project at 1am because daytime campus wi-fi refused. my sleep schedule is now a deployment schedule",
    ],
    comments: [
      "Chale the library steps Wi-Fi story is too real. My deploy ritual is now: carry laptop, find signal, pray.",
      "I feel you. Group work here is a solo project with meeting invitations attached.",
      "This is the part they don't put in the prospectus abeg.",
      "Build it small first, deploy from wherever the network agrees with you. Steps included.",
      "The supervisor email wahala alone can finish a person. Document everything in writing.",
    ],
    secretReplies: [
      "you are not alone in this one, at all",
      "the disappearing group member is a universal constant at this point",
      "sleeping well is also part of the project, abeg rest",
    ],
  },
  {
    key: "ai-nerd",
    username: "amabuilds",
    displayName: "Ama",
    label: "The AI/ML Nerd",
    bio: "ML-curious final year. Asking big questions, dataset small.",
    skills: ["Python", "Machine Learning", "React"],
    isOpenToCollab: false,
    postProbability: 0.4,
    secretProbability: 0.3,
    projectProbability: 0.25,
    posts: [
      {
        type: "discussion",
        title: "Is a final year project worth it if the supervisor never replies?",
        body: "Honest question. Three weeks, two emails, one department visit. At this point I'm supervising myself. Does anyone still receive feedback or is this just the process now?",
      },
      {
        type: "discussion",
        title: "Class vs industry: the gap is not a gap, it's a canyon",
        body: "In class we train a model on a clean CSV and get 99%. In industry the data has missing values, wrong labels and someone's brother uploaded the test set as training data. Nobody taught us the actual job. Learning it from YouTube at 2am like everyone else.",
      },
      {
        type: "project",
        title: "Tiny emotion-detection experiment for my FYP",
        body: "Trying facial emotion recognition with a small dataset because the big ones need GPUs I don't have. It works until the lighting changes, then it thinks everyone is sad. Accicletas. Sharing progress because accountability is real.",
        tech_stack: ["Python", "TensorFlow", "Flask"],
        repo_url: "https://github.com/amabuilds/emotion-fyp",
        status: "in_progress",
      },
      {
        type: "discussion",
        title: "AI wrote my code faster than I can debug it. Am I learning anything?",
        body: "It compiles. It runs. I cannot explain half of it in my own words. If viva comes now, chale. How are you people using these tools without becoming passengers in your own project?",
      },
      {
        type: "discussion",
        title: "My dataset has 200 rows and big dreams",
        body: "Every tutorial assumes you have 50,000 clean rows. I have 200 rows, some duplicated, some mislabelled by me at midnight. Is small-data ML just storytelling with charts, or is there an honest way to do this for FYP?",
      },
    ],
    secrets: [
      "everyone else seems to understand the coursework and I'm just googling everything. every single thing",
      "imposter syndrome is my only consistent course this semester",
      "my supervisor hasn't replied my email in 3 weeks and defence is getting closer every day",
    ],
    comments: [
      "The gap between our coursework and actual industry work should be studied as a course itself.",
      "If it compiles but you can't explain it at viva, that's a future you problem — document as you go.",
      "Small dataset gang rise up. Cleaning 200 rows taught me more than the theory lectures.",
      "Same. The tutorial works, my data does not. Character development.",
    ],
    secretReplies: [
      "googling everything is literally the job description. you are doing fine",
      "final year humbles everybody equally, I promise",
      "the supervisor silence club has many members here",
    ],
  },
  {
    key: "designer",
    username: "esidesigns",
    displayName: "Esi",
    label: "The Designer-Dev",
    bio: "Design-dev. I make interfaces people don't have to squint at.",
    skills: ["UI/UX", "Figma", "React", "Tailwind CSS"],
    isOpenToCollab: true,
    postProbability: 0.4,
    secretProbability: 0.15,
    projectProbability: 0.3,
    posts: [
      {
        type: "discussion",
        title: "Why does every school portal look like 2009?",
        body: "Grey tables, tiny links, a login button hiding like it's shy. Students use this portal every day and it fights them every day. I redesigned the homepage as a practice — tell me if it's actually cleaner or if I'm just decorating the same wahala.",
      },
      {
        type: "project",
        title: "Redesigned the student portal homepage (roast me)",
        body: "Took the portal flow every student knows and rebuilt it: fees balance up front, results where chronological order makes sense, buttons you can actually tap with a thumb. Figma + working prototype. Harsh feedback welcome, soft feedback also accepted.",
        tech_stack: ["Figma", "React", "Tailwind CSS"],
        repo_url: "https://github.com/esidesigns/portal-redesign",
        status: "in_progress",
        looking_for: "Students who use the portal daily to test it",
      },
      {
        type: "discussion",
        title: "Lecturer can't use PowerPoint but can spot my design errors from space",
        body: "Slides from 2014, font still Comic Sans adjacent, but the moment my alignment is 2px off in my own presentation — 'Esi, fix that'. The critique eye is real even when the slide deck is suffering. Respectfully.",
      },
      {
        type: "discussion",
        title: "Design feedback thread: be honest, I can take it",
        body: "Working on a portfolio site and I keep tweaking instead of shipping. Drop your harshest first impressions. What would you change in 10 seconds? Designers of this campus, where are you hiding?",
      },
      {
        type: "project",
        title: "My portfolio finally doesn't look like a template",
        body: "Fourth redesign this year. This one has my actual project screenshots, real colours, and a contact button that doesn't apologise for existing. Shipping it before I redesign it again.",
        tech_stack: ["React", "Tailwind CSS"],
        repo_url: "https://github.com/esidesigns/portfolio",
        status: "shipped",
      },
    ],
    secrets: [
      "i have redesigned my portfolio five times this semester instead of finishing my assignments. five.",
      "nobody notices when you fix the spacing. everybody notices when you don't.",
    ],
    comments: [
      "The portal redesign is needed abeg. Grey table supremacy has suffered us long enough.",
      "Alignment errors are spiritual warfare for designers. I understand completely.",
      "Show the work even if it's rough — rough and shipped teaches you more than perfect and hidden.",
      "Tapping targets matter. If your thumb has to aim like a sniper, the design failed.",
    ],
    secretReplies: [
      "the redesign loop is a trap and we all fall in. ship one, hide the files",
      "somebody notices. the designer notices. that counts",
    ],
  },
  {
    key: "lurker",
    username: "tundelurks",
    displayName: "Tunde",
    label: "The Lurker",
    bio: "Mostly reads. Occasionally surfaces.",
    skills: ["Python"],
    isOpenToCollab: false,
    postProbability: 0.18,
    secretProbability: 0.75,
    projectProbability: 0.15,
    posts: [
      {
        type: "discussion",
        title: "Missing marks after results were released — anyone else?",
        body: "Checked the portal three times. One course blank. Went to the department, was told to 'come back or check later'. Later is doing a lot of work in that sentence. If you're also missing marks, at least we suffer together.",
      },
      {
        type: "project",
        title: "Built a timetable clash checker after registration nearly finished me",
        body: "Registration period chale. I built a small checker: paste your courses, it flags clashes before you queue at the department. Nothing fancy, saved me twice already. Rare post from me, but this one earned it.",
        tech_stack: ["Python", "Flask"],
        repo_url: "https://github.com/tundelurks/timetable-clash-checker",
        status: "shipped",
      },
      {
        type: "discussion",
        title: "Reading week is not reading week",
        body: "Why is it called reading week when half the courses hold last lectures and tests inside it. We are meant to read what we haven't been taught yet. The calendar is fighting us.",
      },
    ],
    secrets: [
      "why is the registry always closed when I need them. always. every time. it's like they sense my arrival",
      "my marks have been missing for two weeks. two. weeks. and they keep saying check later",
      "the shuttle queue at closing time is a real life survival exam nobody prepares you for",
      "exam stress today: I read for 6 hours and retained nothing. my brain just declined the upload",
      "index number wahala: one digit wrong on my form and my whole semester entered witness protection",
      "library seat politics: people reserve seats with a single pen and disappear for 3 hours. the pen is not a reservation",
      "everybody acts like final year is handled. meanwhile half of us are just refreshing portals and praying",
    ],
    comments: [
      "same rotation every semester. the portal and the registry take turns humbling us",
      "the shuttle queue builds character and nothing else",
      "missing marks club has too many members at this point",
      "reading names this one 'reading week' with full chest",
    ],
    secretReplies: [
      "you are not the only one going through this, trust me",
      "the registry queue is a boss fight nobody wins first try",
      "we move. one day off at a time",
    ],
  },
];

export function personaForUsername(username: string): BotPersona | null {
  return BOT_PERSONAS.find((p) => p.username === username.toLowerCase()) ?? null;
}
