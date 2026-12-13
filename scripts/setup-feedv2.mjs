import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Client, TablesDB, Query } from 'node-appwrite';

const env = { ...process.env };
for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const cliEntry = fileURLToPath(new URL('../node_modules/appwrite-cli/dist/cli.cjs', import.meta.url));
function run(args, allowFail = true, label = '') {
  try {
    execFileSync(process.execPath, [cliEntry, ...args], { stdio: 'pipe', env, encoding: 'utf8' });
    console.log('ok:', label || args.join(' ').slice(0, 70));
    return true;
  } catch (e) {
    console.log('FAIL:', label, String(e.stdout || e.stderr || e.message).replace(/\s+/g, ' ').slice(0, 220));
    return false;
  }
}
const DB = 'ustedev_db';
run(['tables-db', 'create-string-column', '--database-id', DB, '--table-id', 'communities', '--key', 'color', '--size', '32', '--required', 'false', '--xdefault', '#7cb4ff'], true, 'communities.color');

// saves table
run(['tables-db', 'delete-table', '--database-id', DB, '--table-id', 'saves'], true, 'delete saves (if exists)');
if (run(['tables-db', 'create-table', '--database-id', DB, '--table-id', 'saves', '--name', 'saves'], true, 'create shell saves')) {
  run(['tables-db', 'create-string-column', '--database-id', DB, '--table-id', 'saves', '--key', 'user_id', '--size', '64', '--required', 'true'], true, 'saves.user_id');
  run(['tables-db', 'create-enum-column', '--database-id', DB, '--table-id', 'saves', '--key', 'target_type', '--elements', 'post', 'secret', '--required', 'true'], true, 'saves.target_type');
  run(['tables-db', 'create-string-column', '--database-id', DB, '--table-id', 'saves', '--key', 'target_id', '--size', '64', '--required', 'true'], true, 'saves.target_id');
  run(['tables-db', 'create-index', '--database-id', DB, '--table-id', 'saves', '--key', 'save_unique', '--type', 'unique', '--columns', 'user_id', 'target_type', 'target_id'], true, 'saves.save_unique');
  run(['tables-db', 'create-index', '--database-id', DB, '--table-id', 'saves', '--key', 'user_idx', '--type', 'key', '--columns', 'user_id'], true, 'saves.user_idx');
}
run(['pull', 'table'], true, 'pull table');

// backfill community colours: curated palette, distinct within the sidebar list order
const PALETTE = ['#7cb4ff', '#5fd3a4', '#f0b43c', '#c4a8ff', '#f08a7c', '#6ee7de', '#ffb86b', '#f28bb4'];
const PREFERRED = { webdev: '#7cb4ff', 'mobile-dev': '#5fd3a4', backend: '#f0b43c', 'ai-ml': '#c4a8ff', 'hackathon-teams': '#f08a7c', gamedev: '#f28bb4', 'game-dev': '#f28bb4' };
const tablesDB = new TablesDB(new Client().setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT).setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT_ID).setKey(env.APPWRITE_API_KEY));
const list = await tablesDB.listRows({ databaseId: DB, tableId: 'communities', queries: [Query.limit(100)] });
const used = new Set();
const sorted = [...list.rows].sort((a, b) => (b.member_count ?? 0) - (a.member_count ?? 0));
for (const c of sorted) {
  let color = PREFERRED[c.slug];
  if (!color || used.has(color)) color = PALETTE.find((p) => !used.has(p)) ?? PALETTE[0];
  used.add(color);
  await tablesDB.updateRow({ databaseId: DB, tableId: 'communities', rowId: c.$id, data: { color } });
  console.log('color', c.slug, color);
}
console.log('done');
