/**
 * One-time bot seeding: creates the 4 bot auth accounts + users rows
 * (is_bot=true, bot_persona set), then posts the initial feed content
 * through the real API routes (see src/server/botEngine.ts runBotSeed).
 *
 * Run (against a local server or prod):
 *   BOT_BASE_URL=http://localhost:3000 npx tsx scripts/bots/seed-bots.ts
 * Requires .env.local with Appwrite keys. Idempotent: existing bots are
 * reused and seed content is skipped if seed_* logs already exist.
 */
import { Client, TablesDB, Query, ID } from "node-appwrite";
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { BOT_PERSONAS } from "../../src/lib/bot-personas";

const env: Record<string, string> = { ...process.env } as Record<string, string>;
for (const line of readFileSync(new URL("../../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m && !env[m[1]]) env[m[1]] = m[2];
}
Object.assign(process.env, env);

const ENDPOINT = env.NEXT_PUBLIC_APPWRITE_ENDPOINT ?? env.APPWRITE_ENDPOINT ?? "";
const PROJECT = env.NEXT_PUBLIC_APPWRITE_PROJECT_ID ?? env.APPWRITE_PROJECT_ID ?? "";
const API_KEY = env.APPWRITE_API_KEY ?? "";
const BASE_URL = (env.BOT_BASE_URL ?? "https://www.ustedev.tech").replace(/\/$/, "");
const DB = "ustedev_db";

const tablesDB = new TablesDB(new Client().setEndpoint(ENDPOINT).setProject(PROJECT).setKey(API_KEY));

async function findUserByUsername(username: string) {
  const r = await tablesDB.listRows({
    databaseId: DB, tableId: "users",
    queries: [Query.equal("username_lower", username.toLowerCase()), Query.limit(1)],
  });
  return r.rows[0] ?? null;
}
async function findUserByStudentId(studentId: string) {
  const r = await tablesDB.listRows({
    databaseId: DB, tableId: "users",
    queries: [Query.equal("student_id", studentId), Query.limit(1)],
  });
  return r.rows[0] ?? null;
}

async function createAuthAccount(userId: string, username: string, displayName: string) {
  const res = await fetch(`${ENDPOINT}/account`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-appwrite-project": PROJECT, "x-appwrite-key": API_KEY },
    body: JSON.stringify({
      userId,
      email: `${username.toLowerCase()}@ustedev.internal`,
      password: randomBytes(18).toString("base64url") + "!1a",
      name: displayName,
    }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(`auth account failed for ${username}: ${JSON.stringify(data)}`);
  }
}

let studentSeq = 9100000001;
async function freeStudentId(): Promise<string> {
  for (;;) {
    const candidate = String(studentSeq++);
    if (!(await findUserByStudentId(candidate))) return candidate;
  }
}

async function ensureBot(persona: (typeof BOT_PERSONAS)[number]) {
  const existing = await findUserByUsername(persona.username);
  if (existing) {
    await tablesDB.updateRow({
      databaseId: DB, tableId: "users", rowId: existing.$id,
      data: {
        is_bot: true,
        bot_persona: persona.key,
        display_name: persona.displayName,
        bio: persona.bio,
        skills: persona.skills,
        is_open_to_collab: persona.isOpenToCollab,
      },
    });
    console.log(`bot exists ↑ @${persona.username} (${existing.$id})`);
    return existing;
  }
  const userId = ID.unique();
  await createAuthAccount(userId, persona.username, persona.displayName);
  const row = await tablesDB.createRow({
    databaseId: DB, tableId: "users", rowId: userId,
    data: {
      username: persona.username,
      username_lower: persona.username.toLowerCase(),
      student_id: await freeStudentId(),
      phone: null,
      phone_verified: true,
      avatar_url: "",
      avatar_file_id: "",
      bio: persona.bio,
      skills: persona.skills,
      display_name: persona.displayName,
      role: "user",
      is_open_to_collab: persona.isOpenToCollab,
      follower_count: 0,
      post_count: 0,
      is_bot: true,
      bot_persona: persona.key,
    },
  });
  console.log(`bot created @${persona.username} (${row.$id})`);
  return row;
}

async function main() {
  for (const persona of BOT_PERSONAS) await ensureBot(persona);

  const engine = await import("../../src/server/botEngine");
  await engine.ensureBotSettings();
  const result = await engine.runBotSeed(BASE_URL);
  for (const line of result.actions) console.log(line);
  console.log(result.skipped ? "seed content already applied" : `seed content done (${result.actions.length} actions) via ${BASE_URL}`);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
