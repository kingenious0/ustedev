"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { CollabTasks as CollabTask } from "@/server/generated/appwrite/types";
import { Badge, Card, Spinner } from "./ui";
import { Icon } from "./icons";

const MAX_TASKS = 3;

export function CollabTasks({
  postId,
  initialTasks,
  isAuthor,
  isLoggedIn,
  viewerId,
}: {
  postId: string;
  initialTasks: CollabTask[];
  isAuthor: boolean;
  isLoggedIn: boolean;
  viewerId: string | null;
}) {
  const router = useRouter();
  const [tasks, setTasks] = useState<CollabTask[]>(initialTasks);
  const [newTitle, setNewTitle] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  async function act(path: string, method: string, body: unknown, apply: (data: { task?: CollabTask; tasks?: CollabTask[]; error?: string }) => void) {
    setError("");
    try {
      const res = await fetch(path, {
        method,
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) { router.push("/login"); return; }
      if (!res.ok) { setError(data.error || "Could not do that."); return; }
      apply(data);
      router.refresh();
    } catch {
      setError("Could not do that. Check your connection.");
    }
  }

  async function claim(task: CollabTask) {
    setBusyId(task.$id);
    await act("/api/collab-tasks", "POST", { task_id: task.$id }, (data) => {
      const updated = data.task;
      if (updated) setTasks((ts) => ts.map((t) => (t.$id === task.$id ? updated : t)));
    });
    setBusyId(null);
  }

  async function patch(task: CollabTask, action: "release" | "done" | "reopen") {
    setBusyId(task.$id);
    await act("/api/collab-tasks", "PATCH", { task_id: task.$id, action }, (data) => {
      const updated = data.task;
      if (updated) setTasks((ts) => ts.map((t) => (t.$id === task.$id ? updated : t)));
    });
    setBusyId(null);
  }

  async function remove(task: CollabTask) {
    setBusyId(task.$id);
    await act("/api/collab-tasks", "DELETE", { task_id: task.$id }, () => {
      setTasks((ts) => ts.filter((t) => t.$id !== task.$id));
    });
    setBusyId(null);
  }

  async function add() {
    const title = newTitle.trim();
    if (!title || adding) return;
    setAdding(true);
    await act("/api/collab-tasks", "POST", { post_id: postId, title }, (data) => {
      const created = data.tasks;
      if (created) setTasks((ts) => [...ts, ...created]);
      setNewTitle("");
    });
    setAdding(false);
  }

  const openCount = tasks.filter((t) => t.status === "open").length;
  const btnCls =
    "inline-flex items-center justify-center px-3 py-1.5 rounded-btn text-[13px] font-semibold min-h-[36px] transition-colors duration-state disabled:opacity-60 shrink-0";

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h2 className="font-semibold text-tx-strong text-[15px]">Tasks</h2>
        <span className="font-mono text-[12px] text-tx-meta">
          {openCount} open · {tasks.length}/{MAX_TASKS}
        </span>
      </div>
      <p className="text-[13px] text-tx-meta mt-1">
        Specific things this project needs. Claim one and the author gets notified.
      </p>

      {tasks.length > 0 ? (
        <ul className="mt-3 divide-y divide-line">
          {tasks.map((t) => {
            const status = t.status ?? "open";
            const mine = !!viewerId && viewerId === t.claimed_by;
            return (
              <li key={t.$id} className="flex items-center gap-3 py-3 flex-wrap">
                <span className={`flex-1 min-w-[160px] text-[14.5px] leading-[21px] ${status === "done" ? "text-tx-meta line-through" : "text-tx-primary"}`}>
                  {t.title}
                </span>
                {status === "open" && <Badge variant="neutral">Open</Badge>}
                {status === "claimed" && (
                  <Badge variant="collab">
                    Claimed{t.claimed_by_username ? ` · @${t.claimed_by_username}` : ""}
                  </Badge>
                )}
                {status === "done" && <Badge variant="shipped">Done</Badge>}

                {busyId === t.$id ? (
                  <Spinner size={16} className="text-accent shrink-0" />
                ) : status === "open" && !isAuthor ? (
                  isLoggedIn ? (
                    <button type="button" onClick={() => claim(t)} className={`${btnCls} bg-accent text-on-accent hover:brightness-110`}>
                      I’ll help with this
                    </button>
                  ) : (
                    <Link href="/login" className={`${btnCls} bg-accent text-on-accent hover:brightness-110`}>
                      I’ll help with this
                    </Link>
                  )
                ) : null}

                {status === "claimed" && mine && (
                  <button type="button" onClick={() => patch(t, "release")} className={`${btnCls} border border-line-input text-tx-body hover:text-tx-primary hover:border-line-emphasis`}>
                    Release
                  </button>
                )}
                {status === "claimed" && isAuthor && (
                  <button type="button" onClick={() => patch(t, "done")} className={`${btnCls} bg-accent text-on-accent hover:brightness-110`}>
                    Mark done
                  </button>
                )}
                {status === "done" && isAuthor && (
                  <button type="button" onClick={() => patch(t, "reopen")} className={`${btnCls} border border-line-input text-tx-body hover:text-tx-primary hover:border-line-emphasis`}>
                    Reopen
                  </button>
                )}
                {status === "open" && isAuthor && (
                  <button type="button" onClick={() => remove(t)} aria-label={`Delete task ${t.title}`} className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] text-tx-meta hover:text-tx-primary transition-colors duration-state shrink-0">
                    <Icon name="x" size={15} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-[13.5px] text-tx-meta mt-3">
          {isAuthor ? "No tasks yet — add the specific help you need below." : "No tasks listed on this post yet."}
        </p>
      )}

      {isAuthor && tasks.length < MAX_TASKS && (
        <form
          className="mt-3 flex items-center gap-2"
          onSubmit={(e) => { e.preventDefault(); void add(); }}
        >
          <label htmlFor={`task-new-${postId}`} className="sr-only">New task title</label>
          <input
            id={`task-new-${postId}`}
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="e.g. Map view UI, API auth, Android testing"
            maxLength={128}
            className="flex-1 min-w-0 bg-canvas border border-line-input rounded-btn px-3 py-2 text-[14px] text-tx-primary placeholder:text-tx-meta focus:border-accent focus:outline-none min-h-[40px]"
          />
          <button type="submit" disabled={!newTitle.trim() || adding} className={`${btnCls} bg-accent text-on-accent hover:brightness-110 disabled:opacity-50 disabled:pointer-events-none`}>
            {adding ? "Adding…" : "Add task"}
          </button>
        </form>
      )}

      {error && (
        <p className="text-[13px] mt-2.5" style={{ color: "var(--badge-error-text)" }} role="alert">{error}</p>
      )}
    </Card>
  );
}
