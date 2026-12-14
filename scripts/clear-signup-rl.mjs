import { Client, TablesDB, Query } from 'node-appwrite';
import { readFileSync } from 'node:fs';
const env = {};
for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const db = new TablesDB(new Client().setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT).setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT_ID).setKey(env.APPWRITE_API_KEY));
const rows = await db.listRows({ databaseId: 'ustedev_db', tableId: 'rate_limits', queries: [Query.limit(200)] });
const hits = rows.rows.filter((r) => (r.rkey || '').startsWith('signup:'));
for (const r of hits) await db.deleteRow({ databaseId: 'ustedev_db', tableId: 'rate_limits', rowId: r.$id });
console.log('deleted', hits.length, 'signup rows of', rows.total, 'total');
