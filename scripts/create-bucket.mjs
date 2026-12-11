import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const env = { ...process.env };
for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const cliEntry = fileURLToPath(new URL('../node_modules/appwrite-cli/dist/cli.cjs', import.meta.url));
function run(args) {
  execFileSync(process.execPath, [cliEntry, ...args], { stdio: 'inherit', env });
}
run(['storage', 'create-bucket',
  '--bucket-id', 'avatars',
  '--name', 'avatars',
  '--permissions', 'read("any")',
  '--allowed-file-extensions', 'png',
  '--allowed-file-extensions', 'jpg',
  '--allowed-file-extensions', 'jpeg',
  '--allowed-file-extensions', 'webp',
  '--maximum-file-size', '2097152',
  '--json']);
run(['pull', 'bucket']);
