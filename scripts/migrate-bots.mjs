// Migration: live bot accounts (additive, idempotent).
// - users.is_bot (bool, default false)
// - users.bot_persona (string, default "")
// - bot_logs table: one row per bot action (auditing + daily rate limits)
// - bot_settings table: singleton "global" row { paused } toggled from /moderation
// Run: node scripts/migrate-bots.mjs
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

// Bot flags on users
run(['tables-db', 'create-boolean-column', ...DB, '--table-id', 'users', '--key', 'is_bot', '--required', 'false', '--xdefault', 'false'], true);
str('users', 'bot_persona', 32);

// bot_logs
run(['tables-db', 'create-table', ...DB, '--table-id', 'bot_logs', '--name', 'bot_logs'], true);
str('bot_logs', 'bot_user_id', 64);
str('bot_logs', 'bot_username', 32);
str('bot_logs', 'action', 32);
str('bot_logs', 'target_type', 16);
str('bot_logs', 'target_id', 64);
str('bot_logs', 'detail', 512);
run(['tables-db', 'create-index', ...DB, '--table-id', 'bot_logs', '--key', 'bot_idx', '--type', 'key', '--columns', 'bot_user_id'], true);

// bot_settings (singleton row id "global")
run(['tables-db', 'create-table', ...DB, '--table-id', 'bot_settings', '--name', 'bot_settings'], true);
run(['tables-db', 'create-boolean-column', ...DB, '--table-id', 'bot_settings', '--key', 'paused', '--required', 'false', '--xdefault', 'false'], true);

run(['pull', 'table']);
run(['generate', '-o', 'src/server/generated', '-l', 'typescript']);
const typesPath = new URL('../src/server/generated/appwrite/types.ts', import.meta.url);
const generated = readFileSync(typesPath, 'utf8');
const patched = generated.replace(
  /export type QueryableKeys<T> = \{\n  \[K in keyof T\]: ExtractQueryValue<T\[K\]> extends never \? never : K;\n\}\[keyof T\];/,
  'export type QueryableKeys<T> = keyof T;',
);
if (patched !== generated) writeFileSync(typesPath, patched);

// Regenerate/refresh the config snapshot too (new tables + columns).
run(['pull', 'table']);
console.log('bots migration done');
