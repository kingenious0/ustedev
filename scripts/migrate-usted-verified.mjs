// Migration: USTED Verified badge (format-based, additive, idempotent).
// - users.is_usted_verified (bool, default false)
// Backfills existing users whose student_id matches the USTED format:
// 10 digits, first digit 5/7/8, digits 2-3 in {23,24,25,26}.
// Signup sets the flag for new users (see src/app/api/auth/signup/route.ts).
// Run: node scripts/migrate-usted-verified.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Client, TablesDB, Query } from 'node-appwrite';

const env = { ...process.env };
for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const cliEntry = fileURLToPath(new URL('../node_modules/appwrite-cli/dist/cli.cjs', import.meta.url));
function run(args, allowFail = false) {
  try {
    execFileSync(process.execPath, [cliEntry, ...args], { stdio: 'inherit', env });
  } catch (e) {
    if (!allowFail) throw e;
    console.log('ignored:', args.slice(0, 4).join(' '));
  }
}
const DB = ['--database-id', 'ustedev_db'];

run(['tables-db', 'create-boolean-column', ...DB, '--table-id', 'users', '--key', 'is_usted_verified', '--required', 'false', '--xdefault', 'false'], true);

run(['pull', 'table']);
run(['generate', '-o', 'src/server/generated', '-l', 'typescript']);
const typesPath = new URL('../src/server/generated/appwrite/types.ts', import.meta.url);
const generated = readFileSync(typesPath, 'utf8');
const patched = generated.replace(
  /export type QueryableKeys<T> = \{\n  \[K in keyof T\]: ExtractQueryValue<T\[K\]> extends never \? never : K;\n\}\[keyof T\];/,
  'export type QueryableKeys<T> = keyof T;',
);
if (patched !== generated) writeFileSync(typesPath, patched);

// Backfill existing users whose student_id already matches the format.
const FORMAT = /^[578](?:23|24|25|26)\d{7}$/;
const tablesDB = new TablesDB(new Client()
  .setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT)
  .setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT_ID)
  .setKey(env.APPWRITE_API_KEY));
let updated = 0;
let offset = 0;
for (;;) {
  const res = await tablesDB.listRows({
    databaseId: 'ustedev_db', tableId: 'users',
    queries: [Query.orderAsc('$createdAt'), Query.limit(500), Query.offset(offset)],
  });
  for (const u of res.rows) {
    if (!u.is_usted_verified && FORMAT.test(String(u.student_id ?? ''))) {
      await tablesDB.updateRow({ databaseId: 'ustedev_db', tableId: 'users', rowId: u.$id, data: { is_usted_verified: true } });
      updated++;
    }
  }
  offset += res.rows.length;
  if (res.rows.length < 500) break;
}
console.log(`backfilled is_usted_verified=true for ${updated} existing users`);

run(['pull', 'table']);
console.log('usted verified migration done');
