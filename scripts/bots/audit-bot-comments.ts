/**
 * Audits existing bot comments in production against the strict
 * topic-matching rules (template topics ⊆ persona allowed topics, shared
 * topic with the target, specific-topic requirement) and reports — or
 * with --apply removes — mismatches.
 *
 *   npx tsx scripts/bots/audit-bot-comments.ts           # report only
 *   npx tsx scripts/bots/audit-bot-comments.ts --apply   # mark mismatches removed (+ fix counts)
 */
import { readFileSync } from "node:fs";

const env: Record<string, string> = { ...(process.env as Record<string, string>) };
for (const line of readFileSync(new URL("../../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m && !env[m[1]]) env[m[1]] = m[2];
}
Object.assign(process.env, env);

const APPLY = process.argv.includes("--apply");

function templateMatchesBody(tplBody: string, commentBody: string): boolean {
  if (tplBody === commentBody) return true;
  if (!tplBody.includes("{")) return false;
  const segments = tplBody.split(/\{(?:excerpt|title)\}/).map((s) => s.trim()).filter(Boolean);
  return segments.length > 0 && segments.every((seg) => commentBody.includes(seg));
}

async function main() {
  const { tables } = await import("../../src/server/appwrite");
  const { listBotUsers, getPost, getSecret } = await import("../../src/server/repos");
  const { templateMatches, topicsOfPost, topicsOfSecret } = await import("../../src/server/botEngine");
  const { BOT_PERSONAS, personaForUsername, inferTopics } = await import("../../src/lib/bot-personas");

  const bots = (await listBotUsers()).rows;
  const botById = new Map(bots.map((b) => [b.$id, b]));
  let checked = 0;
  const mismatches: Array<{ commentId: string; bot: string; targetType: string; targetId: string; targetTitle: string; body: string; tplTopics: string[]; targetTopics: string[] }> = [];

  for (const bot of bots) {
    const persona = personaForUsername(bot.username);
    if (!persona) continue;
    const res = await tables.comments.list({
      queries: (q: any) => [q.equal("author_id", bot.$id), q.equal("is_removed", false), q.limit(200)],
    });
    for (const comment of res.rows) {
      checked++;
      const targetType = String(comment.target_type ?? "post");
      const target = targetType === "secret" ? await getSecret(String(comment.target_id)) : await getPost(String(comment.target_id));
      if (!target) continue;
      const targetTopics = targetType === "secret" ? topicsOfSecret(target as never) : topicsOfPost(target as never);
      const targetTitle = targetType === "secret" ? (target as { body?: string }).body?.slice(0, 60) ?? "" : ((target as { title?: string }).title ?? "");

      const pools = [...persona.comments, ...persona.secretReplies, ...persona.commentReplies];
      const tpl = pools.find((t) => templateMatchesBody(t.body, String(comment.body ?? "")));
      const tplTopics = tpl?.topics ?? inferTopics(String(comment.body ?? ""));
      const ok = templateMatches({ body: String(comment.body ?? ""), topics: tplTopics }, targetTopics, persona.allowedTopics);
      if (!ok) {
        mismatches.push({
          commentId: comment.$id,
          bot: bot.username,
          targetType,
          targetId: String(comment.target_id),
          targetTitle,
          body: String(comment.body ?? ""),
          tplTopics,
          targetTopics,
        });
      }
    }
  }

  console.log(`checked ${checked} bot comments · mismatches: ${mismatches.length}`);
  for (const m of mismatches) {
    console.log(`\nMISMATCH @${m.bot} on ${m.targetType} "${m.targetTitle}"`);
    console.log(`  comment(${m.commentId}): ${m.body}`);
    console.log(`  template topics [${m.tplTopics.join(", ")}] vs target topics [${m.targetTopics.join(", ")}]`);
  }

  if (!APPLY) {
    console.log("\n(report only — rerun with --apply to mark mismatches removed)");
    return;
  }

  for (const m of mismatches) {
    await tables.comments.update(m.commentId, { is_removed: true } as never);
    const table = m.targetType === "secret" ? tables.secrets : tables.posts;
    const target = m.targetType === "secret" ? await getSecret(m.targetId) : await getPost(m.targetId);
    const current = Number((target as { comment_count?: number } | null)?.comment_count ?? 0);
    if (current > 0) {
      await table.update(m.targetId, { comment_count: current - 1 } as never).catch(() => undefined);
    }
    console.log(`removed comment ${m.commentId} (@${m.bot})`);
  }
  console.log(`\nremoved ${mismatches.length} mismatched bot comments`);
  void botById;
  void BOT_PERSONAS;
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
