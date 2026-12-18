import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveUser, errorResponse, HttpError } from "@/server/auth";
import { tables } from "@/server/appwrite";
import { getPost, getCollabTask, listCollabTasks } from "@/server/repos";
import { notify } from "@/server/services";
import { isPostAuthor, resolvePostAuthorId } from "@/server/sealed";

const MAX_TASKS_PER_POST = 3;

const createSchema = z.object({
  post_id: z.string().min(1),
  titles: z.array(z.string().trim().min(1).max(128)).max(MAX_TASKS_PER_POST).optional(),
  title: z.string().trim().min(1).max(128).optional(),
});
const claimSchema = z.object({ task_id: z.string().min(1) });
const patchSchema = z.object({
  task_id: z.string().min(1),
  action: z.enum(["release", "done", "reopen"]),
});
const deleteSchema = z.object({ task_id: z.string().min(1) });

/** Create collab tasks on your own post (max 3). Body: { post_id, titles[] | title }. */
export async function POST(req: Request) {
  try {
    const user = await requireActiveUser();
    const raw = (await req.json().catch(() => ({}))) as Record<string, unknown>;

    // Claim mode: { task_id }
    if (typeof raw.task_id === "string") {
      const { task_id } = claimSchema.parse(raw);
      const task = await getCollabTask(task_id);
      if (!task) throw new HttpError(404, "That task doesn't exist.");
      if (task.status !== "open") throw new HttpError(409, "That task is already claimed or done.");
      const post = await getPost(task.post_id ?? "");
      if (!post || post.is_removed) throw new HttpError(404, "That post doesn't exist.");
      if (await isPostAuthor(user.$id, post)) throw new HttpError(400, "That's your own task — someone else gets to claim it.");
      const updated = await tables.collabTasks.update(task.$id, {
        status: "claimed",
        claimed_by: user.$id,
        claimed_by_username: user.username,
      } as never);
      await notify(await resolvePostAuthorId(post), user.$id, "collab_request", "post", post.$id, task.title ?? "a task");
      return NextResponse.json({ task: updated });
    }

    const body = createSchema.parse(raw);
    const titles = [...new Set([...(body.titles ?? []), ...(body.title ? [body.title] : [])].map((t) => t.trim()).filter(Boolean))];
    if (titles.length === 0) throw new HttpError(400, "Give the task a title.");
    const post = await getPost(body.post_id);
    if (!post || post.is_removed) throw new HttpError(404, "That post doesn't exist.");
    if (!(await isPostAuthor(user.$id, post))) throw new HttpError(403, "Only the post author can add tasks.");
    const existing = (await listCollabTasks(post.$id)).rows;
    if (existing.length + titles.length > MAX_TASKS_PER_POST) {
      throw new HttpError(400, `Up to ${MAX_TASKS_PER_POST} tasks per post.`);
    }
    const created = [];
    for (const title of titles) {
      const row = await tables.collabTasks.create({
        post_id: post.$id, title, claimed_by: "", claimed_by_username: "", status: "open",
      } as never);
      created.push(row);
    }
    return NextResponse.json({ tasks: created });
  } catch (e) {
    return errorResponse(e);
  }
}

/** Task lifecycle: claimer releases; owner marks done / reopens. Body: { task_id, action }. */
export async function PATCH(req: Request) {
  try {
    const user = await requireActiveUser();
    const { task_id, action } = patchSchema.parse(await req.json());
    const task = await getCollabTask(task_id);
    if (!task) throw new HttpError(404, "That task doesn't exist.");
    const post = await getPost(task.post_id ?? "");
    if (!post) throw new HttpError(404, "That post doesn't exist.");
    const isOwner = await isPostAuthor(user.$id, post);
    const isClaimant = task.claimed_by === user.$id;

    let data: Record<string, unknown> | null = null;
    if (action === "release" && task.status === "claimed" && isClaimant) {
      data = { status: "open", claimed_by: "", claimed_by_username: "" };
    } else if (action === "done" && task.status === "claimed" && (isOwner || isClaimant)) {
      data = { status: "done" };
    } else if (action === "reopen" && task.status === "done" && isOwner) {
      data = { status: "claimed" };
    }
    if (!data) throw new HttpError(409, "That action isn't available for this task right now.");
    const updated = await tables.collabTasks.update(task.$id, data as never);
    return NextResponse.json({ task: updated });
  } catch (e) {
    return errorResponse(e);
  }
}

/** Owner deletes an open task. Body: { task_id }. */
export async function DELETE(req: Request) {
  try {
    const user = await requireActiveUser();
    const { task_id } = deleteSchema.parse(await req.json().catch(() => ({})));
    const task = await getCollabTask(task_id);
    if (!task) throw new HttpError(404, "That task doesn't exist.");
    const post = await getPost(task.post_id ?? "");
    if (!post || !(await isPostAuthor(user.$id, post))) throw new HttpError(403, "Only the post author can delete tasks.");
    if (task.status !== "open") throw new HttpError(409, "Only open tasks can be deleted.");
    await tables.collabTasks.delete(task.$id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
