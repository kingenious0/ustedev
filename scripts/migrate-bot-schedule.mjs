// Migration: bot_schedule table for staggered/delayed bot actions (additive, idempotent).
// Rows are planned actions (seed posts, delayed replies) with a due_at;
// the bot engine executes due rows on each tick. Columns:
// bot_user_id, bot_username, action, payload (JSON), due_at (ISO), status (pending|done|failed)
// Run: node scripts/migrate-bot-schedule.mjs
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

run(['tables-db', 'create-table', ...DB, '--table-id', 'bot_schedule', '--name', 'bot_schedule'], true);
str('bot_schedule', 'bot_user_id', 64);
str('bot_schedule', 'bot_username', 32);
str('bot_schedule', 'action', 32);
str('bot_schedule', 'payload', 4000);
str('bot_schedule', 'due_at', 40);
str('bot_schedule', 'status', 16, 'pending');
run(['tables-db', 'create-index', ...DB, '--table-id', 'bot_schedule', '--key', 'due_status_idx', '--type', 'key', '--columns', 'status', 'due_at'], true);
run(['tables-db', 'create-index', ...DB, '--table-id', 'bot_schedule', '--key', 'bot_sched_idx', '--type', 'key', '--columns', 'bot_user_id'], true);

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
console.log('bot_schedule migration done');
