// Migration: push_devices table for native push notification tokens (additive).
// Idempotent: existing table/columns/indexes are ignored.
// Run: node scripts/migrate-push-devices.mjs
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
run(['tables-db', 'create-table', ...DB, '--table-id', 'push_devices', '--name', 'push_devices'], true);
// one row per device token; user_id changes if the device signs into another account
run(['tables-db', 'create-string-column', ...DB, '--table-id', 'push_devices', '--key', 'user_id', '--size', '64', '--required', 'true'], true);
run(['tables-db', 'create-enum-column', ...DB, '--table-id', 'push_devices', '--key', 'platform', '--elements', 'android', 'ios', '--required', 'true'], true);
run(['tables-db', 'create-string-column', ...DB, '--table-id', 'push_devices', '--key', 'token', '--size', '512', '--required', 'true'], true);
run(['tables-db', 'create-boolean-column', ...DB, '--table-id', 'push_devices', '--key', 'enabled', '--required', 'false', '--xdefault', 'true'], true);
run(['tables-db', 'create-string-column', ...DB, '--table-id', 'push_devices', '--key', 'last_seen_at', '--size', '40', '--required', 'false', '--xdefault', ''], true);
run(['tables-db', 'create-index', ...DB, '--table-id', 'push_devices', '--key', 'token_unique', '--type', 'unique', '--columns', 'token'], true);
run(['tables-db', 'create-index', ...DB, '--table-id', 'push_devices', '--key', 'user_idx', '--type', 'key', '--columns', 'user_id', 'enabled'], true);

run(['pull', 'table']);
run(['generate', '-o', 'src/server/generated', '-l', 'typescript']);
// The generator emits a mapped QueryableKeys that TS refuses to index with (TS2536).
const typesPath = new URL('../src/server/generated/appwrite/types.ts', import.meta.url);
const generated = readFileSync(typesPath, 'utf8');
const patched = generated.replace(
  /export type QueryableKeys<T> = \{\n  \[K in keyof T\]: ExtractQueryValue<T\[K\]> extends never \? never : K;\n\}\[keyof T\];/,
  'export type QueryableKeys<T> = keyof T;',
);
if (patched !== generated) writeFileSync(typesPath, patched);
console.log('push_devices migration done');
