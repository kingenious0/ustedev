// Migration: notifications.type gains "admin_removed" (moderation deletions
// notify the author with the reason). Updates the enum via REST (superset of
// current values), then pulls + regenerates types. Idempotent.
// Run: node scripts/migrate-admin-removed.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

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
run([
  'tables-db', 'update-enum-column', ...DB,
  '--table-id', 'notifications', '--key', 'type', '--required', 'false', '--xdefault', 'reply',
  '--elements', 'reply', 'mention', 'collab_request', 'milestone', 'secret_reply', 'follow', 'community_post', 'secret_post', 'admin_removed',
]);
console.log("enum updated: reply,mention,collab_request,milestone,secret_reply,follow,community_post,secret_post,admin_removed");

run(['pull', 'table']);
run(['generate', '-o', 'src/server/generated', '-l', 'typescript']);
const typesPath = new URL('../src/server/generated/appwrite/types.ts', import.meta.url);
const generated = readFileSync(typesPath, 'utf8');
const patched = generated.replace(
  /export type QueryableKeys<T> = \{\n  \[K in keyof T\]: ExtractQueryValue<T\[K\]> extends never \? never : K;\n\}\[keyof T\];/,
  'export type QueryableKeys<T> = keyof T;',
);
if (patched !== generated) writeFileSync(typesPath, patched);
// Ensure the enum type includes admin_removed even if generation lagged.
const after = readFileSync(typesPath, 'utf8');
if (!after.includes('"admin_removed"') && after.includes('SECRET_POST = "secret_post"')) {
  writeFileSync(typesPath, after.replace('SECRET_POST = "secret_post"', 'SECRET_POST = "secret_post",\n    ADMIN_REMOVED = "admin_removed"'));
  console.log("patched ADMIN_REMOVED into generated enum");
}
run(['pull', 'table']);
console.log('admin_removed migration done');
