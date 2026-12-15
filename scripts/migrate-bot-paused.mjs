// Migration: per-bot pause flag (additive, idempotent).
// - users.bot_paused (bool, default false) — toggled per-bot from the
//   Bot Roster in founder analytics; the engine skips paused bots.
// Run: node scripts/migrate-bot-paused.mjs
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

run(['tables-db', 'create-boolean-column', ...DB, '--table-id', 'users', '--key', 'bot_paused', '--required', 'false', '--xdefault', 'false'], true);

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
console.log('bot_paused migration done');
