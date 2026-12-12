import { Client, TablesDB, Query } from 'node-appwrite';
import { readFileSync } from 'node:fs';
const env = {};
for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const tablesDB = new TablesDB(new Client().setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT).setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT_ID).setKey(env.APPWRITE_API_KEY));
const list = await tablesDB.listRows({ databaseId: 'ustedev_db', tableId: 'users', queries: [Query.limit(100)] });
for (const u of list.rows) {
  const updates = {};
  const lower = u.username.toLowerCase();
  if (u.username !== lower) updates.username = lower;
  if (!u.phone && u.phone_verified !== true) updates.phone_verified = true; // grandfather existing accounts
  if (Object.keys(updates).length) {
    await tablesDB.updateRow({ databaseId: 'ustedev_db', tableId: 'users', rowId: u.$id, data: updates });
    console.log('updated', u.username, updates);
  }
}
console.log('done');
