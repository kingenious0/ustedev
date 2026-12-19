// Temporary visual check: seed one anonymous thread with 7 aliases
// (6 with illustrations + 1 without), screenshot it, then clean up.
import { readFileSync, writeFileSync } from "node:fs";
import { Client, TablesDB, Query, ID } from "node-appwrite";

const env = {};
for (const l of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = l.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const db = new TablesDB(new Client().setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT).setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT_ID).setKey(env.APPWRITE_API_KEY));
const DB = "ustedev_db";

const ALIASES = ["Anonymous Kenkey", "Anonymous Waakye", "Anonymous Jollof", "Anonymous Fufu", "Anonymous Banku", "Anonymous Sobolo", "Anonymous Koko Frost"];
const BODIES = [
  "hostel water has been off since Monday and we still paid full fees this semester",
  "my supervisor has not replied to a single email since October. defence is in 3 weeks",
  "is it just me or did the shuttle queue get worse after the timetable change",
  "used ai to draft my assignment and the feedback said 'this is not your voice'. cold sweat",
  "the 6am bread seller at my door is my real alarm clock and i hate that it works",
  "who else is first-gen and still pretending they understand the registry forms",
  "first week on campus and nobody explains anything. where do people actually eat cheap",
];

const post = await db.createRow({
  databaseId: DB, tableId: "posts", rowId: ID.unique(),
  data: { type: "post", is_anonymous: true, poll_options: [], title: "", body: "what do you wish someone told you in level 100? drop it here, no names attached", tech_stack: [], collab_intent: "none", compensation: "learning", is_open_to_collab: false, upvotes: 3, target_likes: 30, comment_count: ALIASES.length, is_removed: false },
});
const opAuthor = `tmp-op-${post.$id.slice(-4)}`;
await db.createRow({ databaseId: DB, tableId: "sealed_post_authors", rowId: ID.unique(), data: { post_id: post.$id, author_id: opAuthor, alias_name: "Anonymous Waakye" } });

const commentIds = [];
for (let i = 0; i < ALIASES.length; i++) {
  const authorId = `tmp-u${i}-${post.$id.slice(-4)}`;
  const c = await db.createRow({
    databaseId: DB, tableId: "comments", rowId: ID.unique(),
    data: { target_id: post.$id, target_type: "post", body: BODIES[i], is_anonymous: true, alias_name: ALIASES[i], parent_id: "", score: i % 4, target_likes: 5, is_removed: false },
  });
  await db.createRow({ databaseId: DB, tableId: "sealed_comment_authors", rowId: ID.unique(), data: { comment_id: c.$id, author_id: authorId, alias_name: ALIASES[i], thread_post_id: post.$id } });
  await db.createRow({ databaseId: DB, tableId: "sealed_thread_aliases", rowId: ID.unique(), data: { thread_post_id: post.$id, user_id: authorId, alias_name: ALIASES[i] } });
  commentIds.push(c.$id);
}
writeFileSync(process.env.TEMP + "/alias-thread-seed.json", JSON.stringify({ postId: post.$id, commentIds }));
console.log("SEEDED", post.$id, "comments:", commentIds.length);
