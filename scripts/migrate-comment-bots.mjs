// Migration: comment-only bots (idempotent).
// - 12 bot accounts: is_bot=true, bot_persona="commenter" (never post, never vote)
// - bot_logs gains the audit fields the comment-bot system logs:
//   display_name, llm_model, abstained, parent_comment_id, thread_post_id
// Run: node scripts/migrate-comment-bots.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { Client, TablesDB, Users, Query, ID } from "node-appwrite";
import { randomBytes } from "node:crypto";

const env = { ...process.env };
for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const client = new Client().setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT).setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT_ID).setKey(env.APPWRITE_API_KEY);
const db = new TablesDB(client);
const auth = new Users(client);
const DB = "ustedev_db";

async function attempt(label, fn) {
  try { await fn(); console.log("ok:", label); }
  catch (e) { console.log("skip:", label, "-", String(e.message || e).slice(0, 110)); }
}

await attempt("bot_logs.display_name", () => db.createStringColumn({ databaseId: DB, tableId: "bot_logs", key: "display_name", size: 64, required: false, xdefault: "" }));
await attempt("bot_logs.llm_model", () => db.createStringColumn({ databaseId: DB, tableId: "bot_logs", key: "llm_model", size: 64, required: false, xdefault: "" }));
await attempt("bot_logs.abstained", () => db.createBooleanColumn({ databaseId: DB, tableId: "bot_logs", key: "abstained", required: false, xdefault: false }));
await attempt("bot_logs.parent_comment_id", () => db.createStringColumn({ databaseId: DB, tableId: "bot_logs", key: "parent_comment_id", size: 64, required: false, xdefault: "" }));
await attempt("bot_logs.thread_post_id", () => db.createStringColumn({ databaseId: DB, tableId: "bot_logs", key: "thread_post_id", size: 64, required: false, xdefault: "" }));

const NAMES = ["ama", "kofi", "adjoa", "kwabena", "esi", "yaw", "abena", "kwame", "afia", "kojo", "akosua", "kwesi"];
let created = 0;
for (let i = 0; i < NAMES.length; i++) {
  const handle = `${NAMES[i]}_c${i + 1}`;
  const existing = await db.listRows({ databaseId: DB, tableId: "users", queries: [Query.equal("username", handle), Query.limit(1)] });
  if (existing.rows.length) continue;
  const display = NAMES[i][0].toUpperCase() + NAMES[i].slice(1);
  const acc = await auth.create({ userId: ID.unique(), email: `${handle}@ustedev.internal`, password: randomBytes(20).toString("hex") + "Aa1!", name: display });
  await db.createRow({
    databaseId: DB, tableId: "users", rowId: acc.$id,
    data: {
      username: handle, username_lower: handle, student_id: String(9200000000 + i), display_name: display, bio: "",
      avatar_url: "", banner_url: "", skills: [], role: "user", is_open_to_collab: false, is_founder: false,
      follower_count: 0, post_count: 0, comments_count: 0, upvotes_received: 0, shipped_count: 0,
      notify_secrets: false, notify_community_posts: false, is_bot: true, bot_persona: "commenter",
      is_usted_verified: false, flair_level: "", flair_dept: "", github_username: "", portfolio_url: "",
      looking_for: "", pinned_post_id: "", is_manual_persona: false,
    },
  });
  created++;
}
console.log("comment bots created:", created, "(12 total required)");

// Refresh bot_logs in the local config from its live definition, then regenerate types.
const cfgPath = new URL("../appwrite.config.json", import.meta.url);
const cfg = JSON.parse(readFileSync(cfgPath, "utf8"));
const t = await db.getTable({ databaseId: DB, tableId: "bot_logs" });
const entry = cfg.tables.find((x) => x.$id === "bot_logs");
if (entry) {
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
console.log("comment-bot migration done");
