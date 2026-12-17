import { readFileSync, writeFileSync } from "node:fs";
import { Client, Users, TablesDB, Query } from "node-appwrite";
const env = {};
for (const l of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = l.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const client = new Client().setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT).setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT_ID).setKey(env.APPWRITE_API_KEY);
const db = new TablesDB(client);
const users = new Users(client);
const admins = await db.listRows({ databaseId: "ustedev_db", tableId: "users", queries: [Query.equal("role", "admin"), Query.limit(1)] });
const owner = admins.rows[0];
const sess = await users.createSession(owner.$id);
writeFileSync(process.env.TEMP + "/ustedev-owner-session.txt", sess.secret);
console.log("minted @" + owner.username);
