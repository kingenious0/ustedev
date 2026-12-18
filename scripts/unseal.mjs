#!/usr/bin/env node
// Emergency unseal of an anonymous post/comment author.
//
// Terminal-only by design: there is no API route, no admin screen and no UI
// that can call this. It requires a typed written reason, writes an audit-log
// entry to unseal_audit_log BEFORE printing anything, and prints only to this
// operator's terminal.
//
// Usage:
//   node scripts/unseal.mjs --admin <admin-user-id> --post <postId> --reason "..."
//   node scripts/unseal.mjs --admin <admin-user-id> --comment <commentId> --reason "..."
//
// The --admin value is the operator's UsteDev user id (kept in the audit log).
import { readFileSync } from "node:fs";
import { Client, TablesDB, Query, ID } from "node-appwrite";

const args = process.argv.slice(2);
const get = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] ?? "" : "";
};
const adminId = get("--admin").trim();
const postId = get("--post").trim();
const commentId = get("--comment").trim();
const reason = get("--reason").trim();

if (!adminId || !reason || (!postId && !commentId) || (postId && commentId)) {
  console.error("Usage: node scripts/unseal.mjs --admin <adminUserId> (--post <id> | --comment <id>) --reason \"<why>\"");
  process.exit(1);
}
if (reason.length < 20) {
  console.error("A written reason of at least 20 characters is required.");
  process.exit(1);
}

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

const targetType = postId ? "post" : "comment";
const targetId = postId || commentId;
const tableId = postId ? "sealed_post_authors" : "sealed_comment_authors";
const key = postId ? "post_id" : "comment_id";

const rows = await db.listRows({ databaseId: DB, tableId, queries: [Query.equal(key, targetId), Query.limit(1)] });
const sealed = rows.rows[0];
if (!sealed) {
  console.error(`No sealed author row found for ${targetType} ${targetId}.`);
  process.exit(1);
}

// Audit FIRST: if this write fails, nothing is revealed.
await db.createRow({
  databaseId: DB,
  tableId: "unseal_audit_log",
  rowId: ID.unique(),
  data: { admin_id: adminId, target_type: targetType, target_id: targetId, reason },
});
console.log("Audit entry written.");
console.log(`target: ${targetType} ${targetId}`);
console.log(`alias:  ${sealed.alias_name}`);
console.log(`author: ${sealed.author_id}`);
