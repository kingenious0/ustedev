import { Client, TablesDB, Query } from 'node-appwrite';
import { readFileSync } from 'node:fs';
const env = {};
for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const tablesDB = new TablesDB(new Client().setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT).setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT_ID).setKey(env.APPWRITE_API_KEY));
const r = await tablesDB.listRows({ databaseId: 'ustedev_db', tableId: 'users', queries: [Query.equal('username_lower', 'kingenious'), Query.limit(1)] });
const u = r.rows[0];
if (!u) { console.log('kingenious not found'); process.exit(1); }
await tablesDB.updateRow({ databaseId: 'ustedev_db', tableId: 'users', rowId: u.$id, data: { is_founder: true, role: 'admin' } });
console.log('founder set for', u.username);
