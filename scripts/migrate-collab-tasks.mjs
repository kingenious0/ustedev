// Migration: collab tasks + gig compensation tag (additive, idempotent).
// - collab_tasks table: post_id, title, claimed_by, claimed_by_username, status (open|claimed|done)
// - posts.compensation (string, default "learning"; "paid" = client work/gig)
// Run: node scripts/migrate-collab-tasks.mjs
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
const str = (table, key, size, def = '') =>
  run(['tables-db', 'create-string-column', ...DB, '--table-id', table, '--key', key, '--size', String(size), '--required', 'false', '--xdefault', def], true);

run(['tables-db', 'create-table', ...DB, '--table-id', 'collab_tasks', '--name', 'collab_tasks'], true);
str('collab_tasks', 'post_id', 64);
str('collab_tasks', 'title', 128);
str('collab_tasks', 'claimed_by', 64);
str('collab_tasks', 'claimed_by_username', 32);
str('collab_tasks', 'status', 16, 'open');
run(['tables-db', 'create-index', ...DB, '--table-id', 'collab_tasks', '--key', 'post_idx', '--type', 'key', '--columns', 'post_id'], true);
run(['tables-db', 'create-index', ...DB, '--table-id', 'collab_tasks', '--key', 'claimed_idx', '--type', 'key', '--columns', 'claimed_by'], true);

str('posts', 'compensation', 16, 'learning');

run(['pull', 'table']);
run(['generate', '-o', 'src/server/generated', '-l', 'typescript']);
const typesPath = new URL('../src/server/generated/appwrite/types.ts', import.meta.url);
const generated = readFileSync(typesPath, 'utf8');
const patched = generated.replace(
  /export type QueryableKeys<T> = \{\n  \[K in keyof T\]: ExtractQueryValue<T\[K\]> extends never \? never : K;\n\}\[keyof T\];/,
  'export type QueryableKeys<T> = keyof T;',
);
if (patched !== generated) writeFileSync(typesPath, patched);
run(['pull', 'table']);
console.log('collab tasks migration done');
