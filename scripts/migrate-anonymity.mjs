// Migration: campus-wide anonymous-by-default (Phase 1 of docs/anonymity-plan.md).
// Additive + idempotent. Run: node scripts/migrate-anonymity.mjs
//  - posts: is_anonymous (bool, default true), poll_options (string[]),
//    type enum += post|poll|question, author_id -> nullable
//  - comments: alias_name (string, public-safe snapshot)
//  - votes: poll_option (int, nullable)
//  - NEW server-only tables (no client permissions, API-key access only):
//    sealed_post_authors, sealed_comment_authors, sealed_thread_aliases,
//    alias_names, user_risk, unseal_audit_log, app_config
//  - Seeds alias_names (founder-provided list) + app_config defaults
//  - Data: discussion->post (named), projects stay named; comments on posts
//    backfilled is_anonymous=false; secrets -> anonymous posts preserving
//    the secret $id as the post $id, with sealed author rows + thread
//    aliases; secret comments remap target_type secret->post.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { randomInt } from "node:crypto";
import { fileURLToPath } from "node:url";
import { Client, TablesDB, Query, ID } from "node-appwrite";

const env = { ...process.env };
for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const db = new TablesDB(
  new Client()
    .setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT)
    .setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT_ID)
    .setKey(env.APPWRITE_API_KEY),
);
const DB = "ustedev_db";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function attempt(label, fn) {
  try {
    await fn();
    console.log("ok:", label);
  } catch (e) {
    console.log("skip:", label, "-", String(e.message || e).slice(0, 120));
  }
}

async function waitColumn(tableId, key) {
  for (let i = 0; i < 40; i++) {
    try {
      const col = await db.getColumn({ databaseId: DB, tableId, key });
      if (col?.status === "available") return;
    } catch { /* not created yet */ }
    await sleep(3000);
  }
  console.log("WARN column not available after wait:", tableId, key);
}

// ---------- schema: existing tables ----------
await attempt("posts.is_anonymous", () =>
  db.createBooleanColumn({ databaseId: DB, tableId: "posts", key: "is_anonymous", required: false, xdefault: true }));
await waitColumn("posts", "is_anonymous");

await attempt("posts.poll_options", () =>
  db.createStringColumn({ databaseId: DB, tableId: "posts", key: "poll_options", size: 256, required: false, array: true }));
await waitColumn("posts", "poll_options");

await attempt("posts.type enum += post|poll|question", () =>
  db.updateEnumColumn({ databaseId: DB, tableId: "posts", key: "type", elements: ["project", "discussion", "post", "poll", "question"], required: true, xdefault: null }));
await attempt("posts.author_id nullable", () =>
  db.updateStringColumn({ databaseId: DB, tableId: "posts", key: "author_id", required: false, xdefault: null }));
await waitColumn("posts", "author_id");
try {
  const ac = await db.getColumn({ databaseId: DB, tableId: "posts", key: "author_id" });
  console.log("posts.author_id required now:", ac.required, "status:", ac.status);
} catch (e) { console.log("author_id check err:", String(e.message || e).slice(0, 120)); }

await attempt("comments.alias_name", () =>
  db.createStringColumn({ databaseId: DB, tableId: "comments", key: "alias_name", size: 64, required: false, xdefault: "" }));
await waitColumn("comments", "alias_name");

await attempt("votes.poll_option", () =>
  db.createIntegerColumn({ databaseId: DB, tableId: "votes", key: "poll_option", required: false }));
await waitColumn("votes", "poll_option");

// ---------- schema: new server-only tables ----------
const str = (tableId, key, size, required = true, xdefault = undefined) =>
  attempt(`${tableId}.${key}`, () =>
    db.createStringColumn({ databaseId: DB, tableId, key, size, required, ...(xdefault !== undefined ? { xdefault } : {}) }));
const bool = (tableId, key, xdefault) =>
  attempt(`${tableId}.${key}`, () =>
    db.createBooleanColumn({ databaseId: DB, tableId, key, required: false, xdefault }));
const int = (tableId, key, xdefault) =>
  attempt(`${tableId}.${key}`, () =>
    db.createIntegerColumn({ databaseId: DB, tableId, key, required: false, xdefault }));
const idx = (tableId, key, columns) =>
  attempt(`index ${tableId}.${key}`, () =>
    db.createIndex({ databaseId: DB, tableId, key, type: "unique", columns }));

for (const [tableId, name] of [
  ["sealed_post_authors", "Sealed Post Authors"],
  ["sealed_comment_authors", "Sealed Comment Authors"],
  ["sealed_thread_aliases", "Sealed Thread Aliases"],
  ["alias_names", "Alias Names"],
  ["user_risk", "User Risk"],
  ["unseal_audit_log", "Unseal Audit Log"],
  ["app_config", "App Config"],
]) {
  await attempt(`table ${tableId}`, () =>
    db.createTable({ databaseId: DB, tableId, name, permissions: [], rowSecurity: false, enabled: true }));
  await sleep(1500);
}

await str("sealed_post_authors", "post_id", 64);
await str("sealed_post_authors", "author_id", 64);
await str("sealed_post_authors", "alias_name", 64);
await str("sealed_comment_authors", "comment_id", 64);
await str("sealed_comment_authors", "author_id", 64);
await str("sealed_comment_authors", "alias_name", 64);
await str("sealed_comment_authors", "thread_post_id", 64);
await str("sealed_thread_aliases", "thread_post_id", 64);
await str("sealed_thread_aliases", "user_id", 64);
await str("sealed_thread_aliases", "alias_name", 64);
await str("alias_names", "name", 64);
await bool("alias_names", "is_active", true);
await str("alias_names", "created_by", 64, false, "");
await str("user_risk", "user_id", 64);
await int("user_risk", "strikes", 0);
await str("user_risk", "banned_until", 40, false, "");
await str("unseal_audit_log", "admin_id", 64);
await str("unseal_audit_log", "target_type", 16);
await str("unseal_audit_log", "target_id", 64);
await str("unseal_audit_log", "reason", 1000);
await str("app_config", "key", 64);
await str("app_config", "value_json", 16000);
// NOTE: no description column — app_config hit the table column/size cap in run 1.

await sleep(4000);
await idx("sealed_post_authors", "uq_post", ["post_id"]);
await idx("sealed_comment_authors", "uq_comment", ["comment_id"]);
await idx("sealed_thread_aliases", "uq_thread_user", ["thread_post_id", "user_id"]);
await idx("alias_names", "uq_name", ["name"]);
await idx("user_risk", "uq_user", ["user_id"]);
await idx("app_config", "uq_key", ["key"]);

// ---------- seeds ----------
const ALIAS_SEED = ["Indomie","Sandwich","Egg Sandwich","Kenkey","Ice Kenkey","Waakye","Shito","Kelewele","Gob3","Banku","Fufu","Jollof","Fried Rice","Hausa Koko","Tom Brown","Bofrot","Chinchinga","Fried Yam","Red Red","Tuo Zaafi","Light Soup","Groundnut Soup","Palm Nut Soup","Okro Soup","Kontomire","Ampesi","Fried Plantain","Boiled Plantain","Yam Balls","Tatale","Kaklo","Apapransa","Akple","Eto","Ayoyo","Garden Egg","Gari Soakings","Koose","Kooko","Sobolo","Brukina","Pure Water","Fried Fish","Grilled Tilapia","Khebab","Suya","Gizzard","Beans","Rice Balls","Omotuo","Tea Bread","Butter Bread","Sugar Bread","Meat Pie","Sausage Roll","Doughnut","Noodles","Spaghetti","Omelette","Hot Dog","Burger","Pizza","Shawarma","Wings","Fries","Popcorn","Biscuit","Toffee","Ice Cream","Pancake","Pawpaw","Mango","Pineapple","Watermelon","Orange","Coconut","Tigernut","Groundnut","Cashew","Fig","Avocado","Tomato","Pepper","Ginger","Cassava","Cocoyam","Plantain","Yam"];
for (const name of ALIAS_SEED) {
  const existing = await db.listRows({ databaseId: DB, tableId: "alias_names", queries: [Query.equal("name", name), Query.limit(1)] }).catch(() => null);
  if (!existing?.rows?.length) {
    await db.createRow({ databaseId: DB, tableId: "alias_names", rowId: ID.unique(), data: { name, is_active: true, created_by: "" } }).catch((e) => console.log("alias seed skip", name, String(e.message || e).slice(0, 80)));
  }
}
console.log("alias_names seeded:", ALIAS_SEED.length);

const CONFIG_SEED = [
  ["rate_limits", { established: { posts: 10, comments: 40, votes: 180, reports: 15 }, new_account_hours: 48, new: { posts: 2, comments: 10, votes: 40, reports: 5 } }, "Per-account fixed-window limits (key=account id only)"],
  ["moderation", { auto_hide_reports: 3, auto_hide_image_reports: 2, strikes_for_ban_7d: 3, strikes_for_ban_30d: 6 }, "Auto-hide thresholds + strike bans"],
  ["self_harm", { keywords: ["kill myself", "end my life", "want to die", "hurt myself", "no reason to live", "self harm", "self-harm"], counselling_contact: "USTED counselling contact — to be added by the founder.", emergency_contact: "Emergency contact — to be added by the founder.", message: "It sounds like you're going through a really hard time. You don't have to carry this alone — please reach out to someone you trust, or use the contacts below. Your post is anonymous; nothing here shows your name to other students." }, "Self-harm keyword supportive response (contacts are placeholders until founder supplies real ones)"],
];
for (const [key, value, description] of CONFIG_SEED) {
  const existing = await db.listRows({ databaseId: DB, tableId: "app_config", queries: [Query.equal("key", key), Query.limit(1)] }).catch(() => null);
  void description;
  if (!existing?.rows?.length) {
    await db.createRow({ databaseId: DB, tableId: "app_config", rowId: ID.unique(), data: { key, value_json: JSON.stringify(value) } }).catch((e) => console.log("config seed skip", key, String(e.message || e).slice(0, 80)));
  }
}
console.log("app_config seeded:", CONFIG_SEED.length);

// ---------- data migration ----------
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

const posts = await listAll("posts");
for (const p of posts) {
  if (p.type === "discussion") await db.updateRow({ databaseId: DB, tableId: "posts", rowId: p.$id, data: { type: "post", is_anonymous: false } }).catch(() => undefined);
  else if (p.type === "project") await db.updateRow({ databaseId: DB, tableId: "posts", rowId: p.$id, data: { is_anonymous: false } }).catch(() => undefined);
}
console.log("existing posts backfilled:", posts.length);

const postComments = await listAll("comments", [Query.equal("target_type", "post")]);
for (const c of postComments) {
  if (c.is_anonymous === null || c.is_anonymous === undefined) {
    await db.updateRow({ databaseId: DB, tableId: "comments", rowId: c.$id, data: { is_anonymous: false } }).catch(() => undefined);
  }
}
console.log("existing post comments backfilled:", postComments.length);

function pickAlias(used) {
  const free = ALIAS_SEED.filter((n) => !used.has(n));
  if (free.length) return free[randomInt(free.length)];
  let i = 2;
  while (used.has(`${ALIAS_SEED[0]} ${i}`)) i++;
  return `${ALIAS_SEED[0]} ${i}`;
}

async function aliasFor(threadPostId, userId, cache) {
  const cacheKey = `${threadPostId}:${userId}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey);
  const existing = await db.listRows({ databaseId: DB, tableId: "sealed_thread_aliases", queries: [Query.equal("thread_post_id", threadPostId), Query.equal("user_id", userId), Query.limit(1)] }).catch(() => null);
  if (existing?.rows?.length) { cache.set(cacheKey, existing.rows[0].alias_name); return existing.rows[0].alias_name; }
  const usedRes = await db.listRows({ databaseId: DB, tableId: "sealed_thread_aliases", queries: [Query.equal("thread_post_id", threadPostId), Query.limit(500)] }).catch(() => ({ rows: [] }));
  const used = new Set((usedRes.rows || []).map((r) => r.alias_name));
  const alias = pickAlias(used);
  await db.createRow({ databaseId: DB, tableId: "sealed_thread_aliases", rowId: ID.unique(), data: { thread_post_id: threadPostId, user_id: userId, alias_name: alias } });
  cache.set(cacheKey, alias);
  return alias;
}

const secrets = await listAll("secrets");
const aliasCache = new Map();
let created = 0;
for (const s of secrets) {
  const exists = await db.getRow({ databaseId: DB, tableId: "posts", rowId: s.$id }).then(() => true).catch(() => false);
  if (!exists) {
    await db.createRow({
      databaseId: DB, tableId: "posts", rowId: s.$id,
      data: {
        type: "post", is_anonymous: true, title: "", body: s.body,
        upvotes: s.upvotes ?? 0, comment_count: s.comment_count ?? 0,
        is_removed: s.is_removed ?? false, attachment_ids: s.attachment_ids ?? [],
        tech_stack: [], collab_intent: "none", is_open_to_collab: false, is_pinned: false,
      },
    });
    created++;
  }
  const opAlias = await aliasFor(s.$id, s.author_id, aliasCache);
  const sealedExists = await db.listRows({ databaseId: DB, tableId: "sealed_post_authors", queries: [Query.equal("post_id", s.$id), Query.limit(1)] }).catch(() => null);
  if (!sealedExists?.rows?.length) {
    await db.createRow({ databaseId: DB, tableId: "sealed_post_authors", rowId: ID.unique(), data: { post_id: s.$id, author_id: s.author_id, alias_name: opAlias } }).catch(() => undefined);
  }
  const sComments = await listAll("comments", [Query.equal("target_type", "secret"), Query.equal("target_id", s.$id)]);
  for (const c of sComments) {
    const authorId = c.author_id ?? "";
    const alias = authorId ? await aliasFor(s.$id, authorId, aliasCache) : pickAlias(new Set());
    const patch = { target_type: "post", is_anonymous: true, alias_name: alias };
    await db.updateRow({ databaseId: DB, tableId: "comments", rowId: c.$id, data: patch }).catch(() => undefined);
    if (authorId) {
      await db.updateRow({ databaseId: DB, tableId: "comments", rowId: c.$id, data: { author_id: null } }).catch(() => undefined);
      const scExists = await db.listRows({ databaseId: DB, tableId: "sealed_comment_authors", queries: [Query.equal("comment_id", c.$id), Query.limit(1)] }).catch(() => null);
      if (!scExists?.rows?.length) {
        await db.createRow({ databaseId: DB, tableId: "sealed_comment_authors", rowId: ID.unique(), data: { comment_id: c.$id, author_id: authorId, alias_name: alias, thread_post_id: s.$id } }).catch(() => undefined);
      }
    }
  }
}
console.log(`secrets migrated: ${created} new posts (of ${secrets.length} secrets)`);

// ---------- verification counts ----------
const allPosts = await listAll("posts");
const byType = {};
for (const p of allPosts) { const k = `${p.type}/anon=${p.is_anonymous}`; byType[k] = (byType[k] || 0) + 1; if (p.is_anonymous && p.author_id) console.log("LEAK ROW posts.author_id set on anonymous post:", p.$id); }
console.log("posts by type/anon:", JSON.stringify(byType));
const sealedPosts = await db.listRows({ databaseId: DB, tableId: "sealed_post_authors", queries: [Query.limit(1)] }).then((r) => r.total).catch(() => -1);
console.log("sealed_post_authors total:", sealedPosts);

// ---------- regenerate types ----------
const env2 = { ...process.env };
const cliEntry = fileURLToPath(new URL("../node_modules/appwrite-cli/dist/cli.cjs", import.meta.url));
function run(args) { execFileSync(process.execPath, [cliEntry, ...args], { stdio: "inherit", env: env2 }); }
run(["pull", "table"]);
run(["generate", "-o", "src/server/generated", "-l", "typescript"]);
const typesPath = new URL("../src/server/generated/appwrite/types.ts", import.meta.url);
const generated = readFileSync(typesPath, "utf8");
const patched = generated.replace(
  /export type QueryableKeys<T> = \{\n  \[K in keyof T\]: ExtractQueryValue<T\[K\]> extends never \? never : K;\n\}\[keyof T\];/,
  "export type QueryableKeys<T> = keyof T;",
);
if (patched !== generated) writeFileSync(typesPath, patched);
run(["pull", "table"]);
console.log("anonymity migration done");
