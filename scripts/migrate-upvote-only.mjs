// Migration: 5 more manual personas + upvote-only voting (idempotent).
// - users.is_manual_persona stays; adds @yaw_codes, @akosua_dev, @kofi_backend, @nana_ui, @kwesi_data
//   (normal role='user' accounts, NOT bots)
// - votes: downvote rows (-1) migrate to 0 (neutral); weight 1 for humans, 10 for bots
// - posts.upvotes / comments.score recomputed = sum(weight) of UP votes only
// Run: node scripts/migrate-upvote-only.mjs
import { readFileSync } from "node:fs";
import { Client, TablesDB, Users, Query, ID } from "node-appwrite";
import { randomBytes } from "node:crypto";

const env = {};
for (const l of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = l.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const client = new Client().setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT).setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT_ID).setKey(env.APPWRITE_API_KEY);
const db = new TablesDB(client);
const auth = new Users(client);
const DB = "ustedev_db";

async function listAll(tableId, queries = []) {
  const rows = [];
  for (let offset = 0; ; offset += 100) {
    const res = await db.listRows({ databaseId: DB, tableId, queries: [...queries, Query.limit(100), Query.offset(offset)] });
    rows.push(...res.rows);
    if (res.rows.length < 100) break;
  }
  return rows;
}

// ---- 1. five new manual personas ----
const NEW_PERSONAS = [
  ["yaw_codes", "Yaw", "9100000005"],
  ["akosua_dev", "Akosua", "9100000006"],
  ["kofi_backend", "Kofi B.", "9100000007"],
  ["nana_ui", "Nana", "9100000008"],
  ["kwesi_data", "Kwesi", "9100000009"],
];
for (const [handle, name, sid] of NEW_PERSONAS) {
  const existing = await db.listRows({ databaseId: DB, tableId: "users", queries: [Query.equal("username", handle), Query.limit(1)] });
  if (existing.rows.length) {
    const row = existing.rows[0];
    if (!row.is_manual_persona) await db.updateRow({ databaseId: DB, tableId: "users", rowId: row.$id, data: { is_manual_persona: true } });
    console.log("persona exists:", handle);
    continue;
  }
  const acc = await auth.create({ userId: ID.unique(), email: `${handle}@ustedev.internal`, password: randomBytes(20).toString("hex") + "Aa1!", name });
  await db.createRow({
    databaseId: DB, tableId: "users", rowId: acc.$id,
    data: {
      username: handle, username_lower: handle, student_id: sid, display_name: name, bio: "",
      avatar_url: "", banner_url: "", skills: [], role: "user", is_open_to_collab: false, is_founder: false,
      follower_count: 0, post_count: 0, comments_count: 0, upvotes_received: 0, shipped_count: 0,
      notify_secrets: false, notify_community_posts: false, is_bot: false, bot_persona: "",
      is_usted_verified: false, flair_level: "", flair_dept: "", github_username: "", portfolio_url: "",
      looking_for: "", pinned_post_id: "", is_manual_persona: true,
    },
  });
  console.log("persona created:", handle);
}

// ---- 2. vote normalization ----
const votes = await listAll("votes");
let downMigrated = 0;
for (const v of votes) {
  const patch = {};
  if (Number(v.value ?? 0) < 0) { patch.value = 0; downMigrated++; }
  if (v.weight === null || v.weight === undefined) patch.weight = 1;
  if (Object.keys(patch).length) await db.updateRow({ databaseId: DB, tableId: "votes", rowId: v.$id, data: patch });
}
console.log("downvotes migrated to 0:", downMigrated);

// ---- 3. recompute scores = sum of upvote weights ----
const fresh = await listAll("votes");
const postSums = new Map();
const commentSums = new Map();
for (const v of fresh) {
  if (Number(v.value ?? 0) !== 1) continue;
  const w = Number(v.weight ?? 1);
  const bucket = v.target_type === "comment" ? commentSums : postSums;
  bucket.set(v.target_id, (bucket.get(v.target_id) ?? 0) + w);
}
const posts = await listAll("posts");
let postFixed = 0;
for (const p of posts) {
  const sum = postSums.get(p.$id) ?? 0;
  if ((p.upvotes ?? 0) !== sum) { await db.updateRow({ databaseId: DB, tableId: "posts", rowId: p.$id, data: { upvotes: sum } }); postFixed++; }
}
const comments = await listAll("comments");
let commentFixed = 0;
for (const c of comments) {
  const sum = commentSums.get(c.$id) ?? 0;
  if ((c.score ?? 0) !== sum) { await db.updateRow({ databaseId: DB, tableId: "comments", rowId: c.$id, data: { score: sum } }); commentFixed++; }
}
console.log(`scores recomputed: ${postFixed}/${posts.length} posts, ${commentFixed}/${comments.length} comments`);
console.log("upvote-only migration done");
