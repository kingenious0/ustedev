// Migration: community creators + membership roles + post pinning (additive, idempotent).
// - communities.created_by (string, default "")
// - community_members.role (string, default "member"; creator gets "admin" at creation)
// - posts.is_pinned (bool, default false) + posts.pinned_at (string, default "")
// Run: node scripts/migrate-community-admins.mjs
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

str('communities', 'created_by', 64);
str('community_members', 'role', 16, 'member');
run(['tables-db', 'create-boolean-column', ...DB, '--table-id', 'posts', '--key', 'is_pinned', '--required', 'false', '--xdefault', 'false'], true);
str('posts', 'pinned_at', 40);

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
console.log('community admins + pinning migration done');
