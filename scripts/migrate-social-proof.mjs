// Migration: like-only bots + admin account switcher (idempotent).
// Schema (exactly what the brief specifies):
//  - votes.weight (int, default 1)        humans 1, bots 10
//  - posts.target_likes (int, default 0)  realistic score target (cap 220)
//  - comments.target_likes (int, default 0) (cap 80)
//  - bot_logs.weight (int, default 0)     every bot like is logged with its weight
//  - users.is_manual_persona (bool, default false) founder-run manual accounts
//  - NEW table impersonation_logs: impersonated_by, actor_id, action, target_id, detail
// Data:
//  - 50 like-only bot accounts (is_bot=true, bot_persona="like-bot", no bio/avatar)
//  - 4 manual persona accounts (placeholders: kwame_builds, ama_dev, kofi_stack, esi_ui)
//  - target_likes backfilled for existing posts/comments (>= current score)
// Run: node scripts/migrate-social-proof.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { Client, TablesDB, Users, Query, ID } from "node-appwrite";
import { randomBytes, randomInt } from "node:crypto";

const env = { ...process.env };
for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const client = new Client().setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT).setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT_ID).setKey(env.APPWRITE_API_KEY);
const db = new TablesDB(client);
const auth = new Users(client);
const DB = "ustedev_db";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function attempt(label, fn) {
  try { await fn(); console.log("ok:", label); }
  catch (e) { console.log("skip:", label, "-", String(e.message || e).slice(0, 110)); }
}

// ---------- schema ----------
await attempt("votes.weight", () => db.createIntegerColumn({ databaseId: DB, tableId: "votes", key: "weight", required: false, xdefault: 1 }));
await attempt("posts.target_likes", () => db.createIntegerColumn({ databaseId: DB, tableId: "posts", key: "target_likes", required: false, xdefault: 0 }));
await attempt("comments.target_likes", () => db.createIntegerColumn({ databaseId: DB, tableId: "comments", key: "target_likes", required: false, xdefault: 0 }));
await attempt("bot_logs.weight", () => db.createIntegerColumn({ databaseId: DB, tableId: "bot_logs", key: "weight", required: false, xdefault: 0 }));
await attempt("users.is_manual_persona", () => db.createBooleanColumn({ databaseId: DB, tableId: "users", key: "is_manual_persona", required: false, xdefault: false }));

await attempt("table impersonation_logs", () => db.createTable({ databaseId: DB, tableId: "impersonation_logs", name: "impersonation_logs", permissions: [], rowSecurity: false, enabled: true }));
await sleep(1500);
for (const [key, size] of [["impersonated_by", 64], ["actor_id", 64], ["action", 32], ["target_id", 64], ["detail", 256]]) {
  await attempt(`impersonation_logs.${key}`, () => db.createStringColumn({ databaseId: DB, tableId: "impersonation_logs", key, size, required: key !== "detail", ...(key === "detail" ? { xdefault: "" } : {}) }));
}
for (let i = 0; i < 40; i++) {
  const cols = await db.getTable({ databaseId: DB, tableId: "impersonation_logs" }).then((t) => t.columns || []).catch(() => []);
  if (cols.length >= 5 && cols.every((c) => c.status === "available")) break;
  await sleep(3000);
}

// ---------- weighted target generator (mirrors src/server/likes.ts) ----------
function drawTarget(kind) {
  const r = randomInt(1, 1001) / 1000;
  if (kind === "post") {
    if (r < 0.62) return randomInt(20, 81);   // most land 20–80
    if (r < 0.92) return randomInt(80, 151);  // some 80–150
    return randomInt(150, 201);               // rare 150–200
  }
  if (r < 0.75) return randomInt(2, 16);      // most 2–15
  if (r < 0.95) return randomInt(16, 41);     // occasional 40-ish
  return randomInt(40, 51);                   // occasional 40–50
}

// ---------- existing content: target_likes backfill ----------
async function listAll(tableId) {
  const rows = [];
  for (let offset = 0; ; offset += 100) {
    const r = await db.listRows({ databaseId: DB, tableId, queries: [Query.limit(100), Query.offset(offset)] });
    rows.push(...r.rows);
    if (r.rows.length < 100) break;
  }
  return rows;
}
const posts = await listAll("posts");
let postFilled = 0;
for (const p of posts) {
  if ((p.target_likes ?? 0) > 0) continue;
  const target = Math.min(220, Math.max(Number(p.upvotes ?? 0), drawTarget("post")));
  await db.updateRow({ databaseId: DB, tableId: "posts", rowId: p.$id, data: { target_likes: target } }).catch(() => undefined);
  postFilled++;
}
const comments = await listAll("comments");
let commentFilled = 0;
for (const c of comments) {
  if ((c.target_likes ?? 0) > 0) continue;
  const target = Math.min(80, Math.max(Number(c.score ?? 0), drawTarget("comment")));
  await db.updateRow({ databaseId: DB, tableId: "comments", rowId: c.$id, data: { target_likes: target } }).catch(() => undefined);
  commentFilled++;
}
console.log(`target_likes backfilled: ${postFilled}/${posts.length} posts, ${commentFilled}/${comments.length} comments`);

// ---------- accounts ----------
const FIRST_NAMES = ["ama", "kofi", "esi", "yaw", "akosua", "kwesi", "afia", "kojo", "efua", "tunde", "nana", "adjoa", "kwame", "abena", "femi", "akua", "kweku", "yaa", "selorm", "ebenezer", "gifty", "prince", "sandra", "mawuli", "doris"];
const usersTable = "users";

async function profileExists(username) {
  const r = await db.listRows({ databaseId: DB, tableId: usersTable, queries: [Query.equal("username", username), Query.limit(1)] });
  return r.rows[0] ?? null;
}
async function createAccount({ username, displayName, studentId, isBot, persona, isManualPersona = false, bio = "" }) {
  const existing = await profileExists(username);
  if (existing) return { created: false, id: existing.$id };
  const authUser = await auth.create({ userId: ID.unique(), email: `${username}@ustedev.internal`, password: randomBytes(20).toString("hex") + "Aa1!", name: displayName });
  await db.createRow({
    databaseId: DB, tableId: usersTable, rowId: authUser.$id,
    data: {
      username, username_lower: username, student_id: studentId, display_name: displayName, bio,
      avatar_url: "", banner_url: "", skills: [], role: "user", is_open_to_collab: false, is_founder: false,
      follower_count: 0, post_count: 0, comments_count: 0, upvotes_received: 0, shipped_count: 0,
      notify_secrets: false, notify_community_posts: false, is_bot: isBot, bot_persona: persona,
      is_usted_verified: false, flair_level: "", flair_dept: "", github_username: "", portfolio_url: "",
      looking_for: "", pinned_post_id: "", is_manual_persona: isManualPersona,
    },
  });
  return { created: true, id: authUser.$id };
}

let botCreated = 0;
for (let i = 1; i <= 50; i++) {
  const name = FIRST_NAMES[(i - 1) % FIRST_NAMES.length];
  const handle = `${name}_${i}`;
  const r = await createAccount({ username: handle, displayName: `${name[0].toUpperCase()}${name.slice(1)}`, studentId: String(9000000000 + i), isBot: true, persona: "like-bot" });
  if (r.created) botCreated++;
}
console.log(`like-only bots created: ${botCreated} (50 total required)`);

let personaCreated = 0;
const PERSONAS = [
  ["kwame_builds", "Kwame", "9100000001"],
  ["ama_dev", "Ama", "9100000002"],
  ["kofi_stack", "Kofi", "9100000003"],
  ["esi_ui", "Esi", "9100000004"],
];
for (const [handle, name, sid] of PERSONAS) {
  const r = await createAccount({ username: handle, displayName: name, studentId: sid, isBot: false, persona: "", isManualPersona: true });
  if (r.created) personaCreated++;
}
console.log(`manual personas created: ${personaCreated} (4 placeholders)`);

// ---------- config + types ----------
const cfgPath = new URL("../appwrite.config.json", import.meta.url);
const cfg = JSON.parse(readFileSync(cfgPath, "utf8"));
const ids = new Set((cfg.tables || []).map((t) => t.$id));
if (!ids.has("impersonation_logs")) {
  const t = await db.getTable({ databaseId: DB, tableId: "impersonation_logs" });
  cfg.tables.push({
    $id: "impersonation_logs", $permissions: [], databaseId: DB, name: "impersonation_logs", enabled: true, rowSecurity: false,
    columns: (t.columns || []).map((c) => ({ key: c.key, type: c.type, required: c.required, array: c.array, size: c.size ?? 255, default: c.default ?? null, encrypt: false })),
    indexes: [],
  });
}
// Refresh the columns of the five altered tables from live definitions.
for (const tableId of ["votes", "posts", "comments", "bot_logs", "users"]) {
  const t = await db.getTable({ databaseId: DB, tableId });
  const entry = cfg.tables.find((x) => x.$id === tableId);
  if (!entry) continue;
  entry.columns = (t.columns || []).map((c) => {
    if (c.format === "enum") return { key: c.key, type: "string", required: c.required, array: c.array, default: c.default ?? null, format: "enum", elements: c.elements || [] };
    if (c.type === "string" || c.type === "varchar") return { key: c.key, type: "string", required: c.required, array: c.array, size: c.size ?? 255, default: c.default ?? null, encrypt: false };
    if (c.type === "integer") return { key: c.key, type: "integer", required: c.required, array: c.array, default: c.default ?? null };
    return { key: c.key, type: c.type, required: c.required, array: c.array, default: c.default ?? null };
  });
}
writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + "\n");
const cliEntry = fileURLToPath(new URL("../node_modules/appwrite-cli/dist/cli.cjs", import.meta.url));
execFileSync(process.execPath, [cliEntry, "generate", "-o", "src/server/generated", "-l", "typescript"], { stdio: "inherit", env });
const typesPath = new URL("../src/server/generated/appwrite/types.ts", import.meta.url);
const generated = readFileSync(typesPath, "utf8");
const patched = generated.replace(
  /export type QueryableKeys<T> = \{\n  \[K in keyof T\]: ExtractQueryValue<T\[K\]> extends never \? never : K;\n\}\[keyof T\];/,
  "export type QueryableKeys<T> = keyof T;",
);
if (patched !== generated) writeFileSync(typesPath, patched);
console.log("social-proof migration done");
