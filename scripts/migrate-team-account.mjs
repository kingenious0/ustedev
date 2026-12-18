// Phase 6: retire the 15 fake bot personas, replace with one labelled Team account.
// - Creates auth+profile user @ustedev_team ("UsteDev Team", is_bot, persona=team)
// - Converts bot-authored named posts/comments to anonymous (sealed rows created,
//   author_id nulled) so no fake identity remains displayed anywhere
// - Releases bot-claimed tasks, clears bot follow edges + notification actors
// - Deletes old bot profile rows + auth users
// Run: node scripts/migrate-team-account.mjs  (idempotent)
import { readFileSync } from "node:fs";
import { randomInt, randomBytes } from "node:crypto";
import { Client, TablesDB, Users, Query, ID } from "node-appwrite";

const env = { ...process.env };
for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const client = new Client().setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT).setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT_ID).setKey(env.APPWRITE_API_KEY);
const db = new TablesDB(client);
const authUsers = new Users(client);
const DB = "ustedev_db";

async function listAll(tableId, queries = []) {
  const rows = [];
  let offset = 0;
  for (;;) {
    const res = await db.listRows({ databaseId: DB, tableId, queries: [...queries, Query.limit(100), Query.offset(offset)] });
    rows.push(...res.rows);
    offset += res.rows.length;
    if (res.rows.length < 100) break;
  }
  return rows;
}

// ---- 1. Team account ----
const existingTeam = await db.listRows({ databaseId: DB, tableId: "users", queries: [Query.equal("username", "ustedev_team"), Query.limit(1)] }).catch(() => null);
let teamId = existingTeam?.rows?.[0]?.$id;
if (!teamId) {
  const created = await authUsers.create({
    userId: ID.unique(),
    email: "team@ustedev.internal",
    password: randomBytes(24).toString("hex") + "Aa1!",
    name: "UsteDev Team",
  });
  teamId = created.$id;
  await db.createRow({
    databaseId: DB, tableId: "users", rowId: teamId,
    data: {
      username: "ustedev_team", username_lower: "ustedev_team", student_id: "0000000001",
      display_name: "UsteDev Team", bio: "Official UsteDev account — discussion prompts and polls for USTED students.",
      skills: [], role: "user", is_open_to_collab: false, is_founder: false,
      follower_count: 0, post_count: 0, comments_count: 0, upvotes_received: 0, shipped_count: 0,
      notify_secrets: false, notify_community_posts: false,
      is_bot: true, bot_persona: "team", is_usted_verified: false,
      flair_level: "", flair_dept: "", github_username: "", portfolio_url: "", looking_for: "", pinned_post_id: "",
    },
  });
  console.log("created Team account:", teamId.slice(-6));
} else {
  console.log("Team account already exists:", teamId.slice(-6));
}

// ---- 2. Convert bot-authored content to anonymous (sealed) ----
const botUsers = (await listAll("users", [Query.equal("is_bot", true)])).filter((u) => u.$id !== teamId);
const botIds = new Set(botUsers.map((u) => u.$id));
console.log("old bot accounts:", botUsers.map((u) => u.username).join(", ") || "(none)");

const aliasNamesRes = await db.listRows({ databaseId: DB, tableId: "alias_names", queries: [Query.equal("is_active", true), Query.limit(500)] }).catch(() => ({ rows: [] }));
const aliasPool = aliasNamesRes.rows.map((r) => r.name).filter(Boolean);
const localCache = new Map();
async function aliasFor(threadPostId, userId) {
  const key = `${threadPostId}:${userId}`;
  if (localCache.has(key)) return localCache.get(key);
  const existing = await db.listRows({ databaseId: DB, tableId: "sealed_thread_aliases", queries: [Query.equal("thread_post_id", threadPostId), Query.equal("user_id", userId), Query.limit(1)] }).catch(() => null);
  if (existing?.rows?.length) { localCache.set(key, existing.rows[0].alias_name); return existing.rows[0].alias_name; }
  const usedRes = await db.listRows({ databaseId: DB, tableId: "sealed_thread_aliases", queries: [Query.equal("thread_post_id", threadPostId), Query.limit(500)] }).catch(() => ({ rows: [] }));
  const used = new Set((usedRes.rows || []).map((r) => r.alias_name));
  const free = aliasPool.filter((n) => !used.has(`Anonymous ${n}`));
  let alias;
  if (free.length) alias = `Anonymous ${free[randomInt(free.length)]}`;
  else { let n = 2; const base = `Anonymous ${aliasPool[randomInt(aliasPool.length)]}`; while (used.has(`${base} ${n}`)) n++; alias = `${base} ${n}`; }
  await db.createRow({ databaseId: DB, tableId: "sealed_thread_aliases", rowId: ID.unique(), data: { thread_post_id: threadPostId, user_id: userId, alias_name: alias } }).catch(() => undefined);
  localCache.set(key, alias);
  return alias;
}

if (botIds.size) {
  const allPosts = await listAll("posts");
  let convertedPosts = 0;
  for (const p of allPosts) {
    if (!p.author_id || !botIds.has(p.author_id) || p.is_anonymous) continue;
    const alias = await aliasFor(p.$id, p.author_id);
    const patch = { is_anonymous: true, author_id: null };
    if (p.type === "project") patch.type = "post";
    await db.updateRow({ databaseId: DB, tableId: "posts", rowId: p.$id, data: patch }).catch(() => undefined);
    const sealedExists = await db.listRows({ databaseId: DB, tableId: "sealed_post_authors", queries: [Query.equal("post_id", p.$id), Query.limit(1)] }).catch(() => null);
    if (!sealedExists?.rows?.length) {
      await db.createRow({ databaseId: DB, tableId: "sealed_post_authors", rowId: ID.unique(), data: { post_id: p.$id, author_id: p.author_id, alias_name: alias } }).catch(() => undefined);
    }
    convertedPosts++;
  }
  console.log("bot posts anonymized:", convertedPosts);

  const allComments = await listAll("comments");
  let convertedComments = 0;
  for (const c of allComments) {
    if (!c.author_id || !botIds.has(c.author_id) || c.is_anonymous) continue;
    const alias = await aliasFor(c.target_id, c.author_id);
    await db.updateRow({ databaseId: DB, tableId: "comments", rowId: c.$id, data: { is_anonymous: true, author_id: null, alias_name: alias } }).catch(() => undefined);
    const sealedExists = await db.listRows({ databaseId: DB, tableId: "sealed_comment_authors", queries: [Query.equal("comment_id", c.$id), Query.limit(1)] }).catch(() => null);
    if (!sealedExists?.rows?.length) {
      await db.createRow({ databaseId: DB, tableId: "sealed_comment_authors", rowId: ID.unique(), data: { comment_id: c.$id, author_id: c.author_id, alias_name: alias, thread_post_id: c.target_id } }).catch(() => undefined);
    }
    convertedComments++;
  }
  console.log("bot comments anonymized:", convertedComments);

  // Collab tasks claimed by bots: release claimed ones, scrub display handles on done ones.
  const tasks = await listAll("collab_tasks");
  for (const t of tasks) {
    if (!t.claimed_by || !botIds.has(t.claimed_by)) continue;
    if (t.status === "claimed") {
      await db.updateRow({ databaseId: DB, tableId: "collab_tasks", rowId: t.$id, data: { status: "open", claimed_by: "", claimed_by_username: "" } }).catch(() => undefined);
    } else if (t.status === "done") {
      await db.updateRow({ databaseId: DB, tableId: "collab_tasks", rowId: t.$id, data: { claimed_by: "", claimed_by_username: "a student" } }).catch(() => undefined);
    }
  }
  // Follow edges touching bots + notification actors.
  const follows = await listAll("follows");
  for (const f of follows) {
    if (botIds.has(f.follower_id) || botIds.has(f.followee_id)) await db.deleteRow({ databaseId: DB, tableId: "follows", rowId: f.$id }).catch(() => undefined);
  }
  const notifs = await listAll("notifications");
  for (const n of notifs) {
    if (n.actor_id && botIds.has(n.actor_id)) await db.updateRow({ databaseId: DB, tableId: "notifications", rowId: n.$id, data: { actor_id: "" } }).catch(() => undefined);
  }
  const memberships = await listAll("community_members");
  for (const m of memberships) {
    if (botIds.has(m.user_id)) await db.deleteRow({ databaseId: DB, tableId: "community_members", rowId: m.$id }).catch(() => undefined);
  }
  console.log("bot edges/tasks/notifications scrubbed");

  // Delete old bot accounts (profile rows + auth users).
  for (const u of botUsers) {
    await db.deleteRow({ databaseId: DB, tableId: "users", rowId: u.$id }).catch(() => undefined);
    await authUsers.delete({ userId: u.$id }).catch(() => undefined);
    console.log("deleted bot account:", u.username);
  }
}

// ---- 3. Verify ----
const remainingBots = await db.listRows({ databaseId: DB, tableId: "users", queries: [Query.equal("is_bot", true), Query.limit(100)] }).catch(() => ({ rows: [] }));
console.log("remaining bot accounts:", remainingBots.rows.map((u) => u.username).join(", ") || "(none)");
const leaked = (await listAll("posts")).filter((p) => p.is_anonymous && p.author_id);
console.log("anonymous posts still carrying author_id:", leaked.length);
console.log("team migration done");
