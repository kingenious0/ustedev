// Migration: notification preferences (additive, idempotent).
// - users.notify_secrets (bool, default true)
// - users.notify_community_posts (bool, default true)  [global default, per-community overrides]
// - community_members.notify_new_posts (bool, default false)
// - notifications.type enum gains community_post, secret_post
// Run: node scripts/migrate-notification-prefs.mjs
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

// User notification prefs
run(['tables-db', 'create-boolean-column', ...DB, '--table-id', 'users', '--key', 'notify_secrets', '--required', 'false', '--xdefault', 'true'], true);
run(['tables-db', 'create-boolean-column', ...DB, '--table-id', 'users', '--key', 'notify_community_posts', '--required', 'false', '--xdefault', 'true'], true);

// Per-community opt-in (default OFF)
run(['tables-db', 'create-boolean-column', ...DB, '--table-id', 'community_members', '--key', 'notify_new_posts', '--required', 'false', '--xdefault', 'false'], true);

// Extend notification type enum (keeps existing values, adds two)
run([
  'tables-db', 'update-enum-column', ...DB,
  '--table-id', 'notifications', '--key', 'type', '--required', 'true',
  '--elements', 'reply', 'mention', 'collab_request', 'milestone', 'secret_reply', 'follow', 'community_post', 'secret_post',
], true);

run(['pull', 'table']);
run(['generate', '-o', 'src/server/generated', '-l', 'typescript']);
const typesPath = new URL('../src/server/generated/appwrite/types.ts', import.meta.url);
const generated = readFileSync(typesPath, 'utf8');
const patched = generated.replace(
  /export type QueryableKeys<T> = \{\n  \[K in keyof T\]: ExtractQueryValue<T\[K\]> extends never \? never : K;\n\}\[keyof T\];/,
  'export type QueryableKeys<T> = keyof T;',
);
if (patched !== generated) writeFileSync(typesPath, patched);
console.log('notification prefs migration done');
