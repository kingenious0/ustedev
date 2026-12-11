import { Client, TablesDB, Query } from 'node-appwrite';
import { readFileSync } from 'node:fs';

const username = process.argv[2];
if (!username) {
  console.error('usage: node scripts/promote-admin.mjs <username>');
  process.exit(1);
}
const env = {};
for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const tablesDB = new TablesDB(new Client()
  .setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT)
  .setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT_ID)
  .setKey(env.APPWRITE_API_KEY));

const r = await tablesDB.listRows({
  databaseId: 'ustedev_db',
  tableId: 'users',
  queries: [Query.equal('username_lower', username.toLowerCase()), Query.limit(1)],
});
const user = r.rows[0];
if (!user) {
  console.log(`NOT FOUND: no users row for "${username}". Sign up on the live site first, then re-run.`);
  process.exit(2);
}
if (user.role === 'admin') {
  console.log(`already admin: ${user.username}`);
  process.exit(0);
}
const updated = await tablesDB.updateRow({
  databaseId: 'ustedev_db',
  tableId: 'users',
  rowId: user.$id,
  data: { role: 'admin' },
});
console.log(`promoted: ${updated.username} (role=${updated.role})`);
