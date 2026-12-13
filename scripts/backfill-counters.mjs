import { Client, TablesDB, Query } from 'node-appwrite';
import { readFileSync } from 'node:fs';

const env = {};
for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const tablesDB = new TablesDB(new Client().setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT).setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT_ID).setKey(env.APPWRITE_API_KEY));
const DB = 'ustedev_db';

async function listAll(table, queries = []) {
  const rows = [];
  let cursor = null;
  for (;;) {
    const q = [...queries, Query.limit(100)];
    if (cursor) q.push(Query.cursorAfter(cursor));
    const res = await tablesDB.listRows({ databaseId: DB, tableId: table, queries: q });
    rows.push(...res.rows);
    if (res.rows.length < 100) break;
    cursor = res.rows[res.rows.length - 1].$id;
  }
  return rows;
}

const users = await listAll('users');
const posts = await listAll('posts', [Query.equal('is_removed', false)]);
const secrets = await listAll('secrets', [Query.equal('is_removed', false)]);
const comments = await listAll('comments', [Query.equal('is_removed', false)]);
const attachments = await listAll('attachments');

for (const u of users) {
  const myPosts = posts.filter((p) => p.author_id === u.$id);
  const shipped = myPosts.filter((p) => p.type === 'project' && p.status === 'shipped').length;
  const myComments = comments.filter((c) => c.author_id === u.$id);
  const upvotes = myPosts.reduce((s, p) => s + (p.upvotes ?? 0), 0)
    + comments.filter((c) => c.author_id === u.$id).reduce((s, c) => s + (c.score ?? 0), 0);
  await tablesDB.updateRow({
    databaseId: DB, tableId: 'users', rowId: u.$id,
    data: { shipped_count: shipped, comments_count: myComments.length, upvotes_received: upvotes },
  });
  console.log(u.username, { shipped, comments: myComments.length, upvotes });
}

const byTarget = new Map();
for (const a of attachments) {
  if (!a.target_id) continue;
  const key = `${a.target_type}:${a.target_id}`;
  const arr = byTarget.get(key) ?? [];
  arr.push(a.file_id);
  byTarget.set(key, arr);
}
for (const p of posts) {
  const ids = byTarget.get(`post:${p.$id}`) ?? [];
  await tablesDB.updateRow({ databaseId: DB, tableId: 'posts', rowId: p.$id, data: { attachment_ids: ids } });
}
for (const s of secrets) {
  const ids = byTarget.get(`secret:${s.$id}`) ?? [];
  await tablesDB.updateRow({ databaseId: DB, tableId: 'secrets', rowId: s.$id, data: { attachment_ids: ids } });
}
console.log('attachment_ids backfilled for', posts.length, 'posts and', secrets.length, 'secrets');
console.log('done');
