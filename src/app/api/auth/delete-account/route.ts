/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  requireActiveUser, errorResponse, HttpError, createSession, deleteSession, syntheticEmail,
  clearSessionCookie, getSessionSecret,
} from "@/server/auth";
import { tables, tablesDB, storage, usersAdmin, DB_ID, ATTACHMENTS_BUCKET } from "@/server/appwrite";
import { adjustUserCounter } from "@/server/services";
import { getPost, getSecret, getComment } from "@/server/repos";

const schema = z.object({ password: z.string().min(1) });

async function deleteRows(table: "posts" | "secrets" | "comments" | "votes" | "saves" | "hiddenItems" | "notifications" | "attachments" | "communityMembers" | "follows", queries: (q: never) => string[]) {
  try {
        const res = await (tables[table] as any).list({ queries });
    for (const row of res.rows) {
      await (tables[table] as any).delete(row.$id).catch(() => undefined);
    }
    return res.rows;
  } catch {
    return [];
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await requireActiveUser();
    const body = schema.parse(await req.json());
    const probe = await createSession(syntheticEmail(user.username), body.password).catch(() => null);
    if (!probe) throw new HttpError(401, "That password doesn't match.");
    await deleteSession(probe).catch(() => undefined);

    const uid = user.$id;

    // Undo reputation impact of this user's votes on other people's content.
        const myVotes = await tables.votes.list({ queries: (q: any) => [q.equal("voter_id", uid), q.limit(200)] });
    for (const v of myVotes.rows) {
      const target = v.target_type === "post" ? await getPost(v.target_id) : v.target_type === "secret" ? await getSecret(v.target_id) : await getComment(v.target_id);
      const recipient = (target as { author_id?: string } | null)?.author_id;
      if (recipient && recipient !== uid && v.value) {
        await adjustUserCounter(recipient, "upvotes_received", -v.value);
      }
    }

    // Remove uploaded attachment files + rows.
        const myAtts = await tables.attachments.list({ queries: (q: any) => [q.equal("uploader_id", uid), q.limit(200)] });
    for (const a of myAtts.rows) {
      await storage.deleteFile({ bucketId: ATTACHMENTS_BUCKET, fileId: a.file_id }).catch(() => undefined);
    }

    await deleteRows("attachments", ((q: any) => [q.equal("uploader_id", uid), q.limit(200)]) as never);
    await deleteRows("comments", ((q: any) => [q.equal("author_id", uid), q.limit(200)]) as never);
    await deleteRows("posts", ((q: any) => [q.equal("author_id", uid), q.limit(200)]) as never);
    await deleteRows("secrets", ((q: any) => [q.equal("author_id", uid), q.limit(200)]) as never);
    await deleteRows("votes", ((q: any) => [q.equal("voter_id", uid), q.limit(200)]) as never);
    await deleteRows("saves", ((q: any) => [q.equal("user_id", uid), q.limit(200)]) as never);
    await deleteRows("hiddenItems", ((q: any) => [q.equal("user_id", uid), q.limit(200)]) as never);
    await deleteRows("notifications", ((q: any) => [q.equal("recipient_id", uid), q.limit(200)]) as never);
    await deleteRows("notifications", ((q: any) => [q.equal("actor_id", uid), q.limit(200)]) as never);
    await deleteRows("communityMembers", ((q: any) => [q.equal("user_id", uid), q.limit(200)]) as never);
    await deleteRows("follows", ((q: any) => [q.equal("follower_id", uid), q.limit(200)]) as never);
    await deleteRows("follows", ((q: any) => [q.equal("followee_id", uid), q.limit(200)]) as never);

    await tables.users.delete(uid);
    await usersAdmin.delete({ userId: uid }).catch(() => undefined);
    void tablesDB;
    void DB_ID;

    const secret = await getSessionSecret();
    if (secret) await deleteSession(secret).catch(() => undefined);
    await clearSessionCookie();
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
