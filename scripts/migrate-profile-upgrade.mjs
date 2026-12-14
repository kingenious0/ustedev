// Migration: profile upgrade (additive only).
//   users:  display_name, banner_url, banner_file_id, github_username,
//           portfolio_url, looking_for, pinned_post_id   (follower_count exists)
//   posts:  repo_clicks            (powers the "Repo clicks" insight)
//   new:    profile_views         (30-day profile views, deduped per viewer/day)
// Idempotent: existing columns/tables are ignored. Run: node scripts/migrate-profile-upgrade.mjs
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
    console.log('ignored failure:', args.slice(0, 3).join(' '));
  }
}

const DB = ['--database-id', 'ustedev_db'];
const str = (table, key, size) => run(['tables-db', 'create-string-column', ...DB, '--table-id', table, '--key', key, '--size', String(size), '--required', 'false', '--xdefault', ''], true);

// users
for (const [key, size] of [['display_name', 64], ['banner_url', 512], ['banner_file_id', 64], ['github_username', 64], ['portfolio_url', 512], ['looking_for', 128], ['pinned_post_id', 64]]) {
  str('users', key, size);
}
// posts
run(['tables-db', 'create-integer-column', ...DB, '--table-id', 'posts', '--key', 'repo_clicks', '--required', 'false', '--xdefault', '0'], true);

// profile_views table (empty shell first, then columns/indexes, per setup-feedv2 pattern)
run(['tables-db', 'create-table', ...DB, '--table-id', 'profile_views', '--name', 'profile_views'], true);
run(['tables-db', 'create-string-column', ...DB, '--table-id', 'profile_views', '--key', 'profile_user_id', '--size', '64', '--required', 'true'], true);
run(['tables-db', 'create-string-column', ...DB, '--table-id', 'profile_views', '--key', 'viewer_id', '--size', '64', '--required', 'true'], true);
run(['tables-db', 'create-string-column', ...DB, '--table-id', 'profile_views', '--key', 'day', '--size', '10', '--required', 'true'], true);
run(['tables-db', 'create-index', ...DB, '--table-id', 'profile_views', '--key', 'viewer_day_unique', '--type', 'unique', '--columns', 'profile_user_id', 'viewer_id', 'day', '--orders', 'ASC', 'ASC', 'ASC'], true);
run(['tables-db', 'create-index', ...DB, '--table-id', 'profile_views', '--key', 'profile_day_idx', '--type', 'key', '--columns', 'profile_user_id', 'day', '--orders', 'ASC', 'ASC'], true);

run(['pull', 'table']);
run(['generate', '-o', 'src/server/generated', '-l', 'typescript']);
// The generator emits a mapped QueryableKeys that TS refuses to index with
// (TS2536 across every table). keyof T is equivalent and type-checks.
const typesPath = new URL('../src/server/generated/appwrite/types.ts', import.meta.url);
const generated = readFileSync(typesPath, 'utf8');
const patched = generated.replace(
  /export type QueryableKeys<T> = \{\n  \[K in keyof T\]: ExtractQueryValue<T\[K\]> extends never \? never : K;\n\}\[keyof T\];/,
  'export type QueryableKeys<T> = keyof T;',
);
if (patched !== generated) writeFileSync(typesPath, patched);
console.log('migration done');
