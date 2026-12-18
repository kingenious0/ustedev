// Migration: Google account linking (idempotent).
// - users.linked_google_account_id (string 64, default "") mirrors linked_github_account_id:
//   the Google OAuth account id mapped to this profile so future Google sign-ins
//   land here instead of creating a duplicate.
// Run: node scripts/migrate-google-link.mjs
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const env = { ...process.env };
for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const cliEntry = fileURLToPath(new URL("../node_modules/appwrite-cli/dist/cli.cjs", import.meta.url));
function run(args, allowFail = false) {
  try {
    execFileSync(process.execPath, [cliEntry, ...args], { stdio: "inherit", env });
  } catch (e) {
    if (!allowFail) throw e;
    console.log("ignored:", args.slice(0, 4).join(" "));
  }
}
const DB = ["--database-id", "ustedev_db"];

run(["tables-db", "create-string-column", ...DB, "--table-id", "users", "--key", "linked_google_account_id", "--size", "64", "--required", "false", "--xdefault", ""], true);

run(["pull", "table"]);
// Dedupe config keeping last occurrence (repeated pulls otherwise duplicate entries).
const cfgPath = new URL("../appwrite.config.json", import.meta.url);
const cfg = JSON.parse(readFileSync(cfgPath, "utf8"));
const seen = new Map();
for (const t of cfg.tables || []) seen.set(t.$id || t.id || t.name, t);
cfg.tables = [...seen.values()];
writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + "\n");
run(["generate", "-o", "src/server/generated", "-l", "typescript"]);
const typesPath = new URL("../src/server/generated/appwrite/types.ts", import.meta.url);
const generated = readFileSync(typesPath, "utf8");
const patched = generated.replace(
  /export type QueryableKeys<T> = \{\n  \[K in keyof T\]: ExtractQueryValue<T\[K\]> extends never \? never : K;\n\}\[keyof T\];/,
  "export type QueryableKeys<T> = keyof T;",
);
if (patched !== generated) writeFileSync(typesPath, patched);
console.log("google link column in types:", generated.includes("linked_google_account_id"));
