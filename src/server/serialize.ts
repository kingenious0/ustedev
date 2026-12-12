import type { Users } from "./generated/appwrite/types";

/** Fields safe to send to the browser. student_id only leaves the server for self/admin. */
export function publicUser(user: Users, viewer: Users | null) {
  const isSelf = viewer?.$id === user.$id;
  const isAdmin = viewer?.role === "admin";
  return {
    $id: user.$id,
    username: user.username,
    avatar_url: user.avatar_url ?? "",
    bio: user.bio ?? "",
    skills: user.skills ?? [],
    role: user.role ?? "user",
    is_open_to_collab: !!user.is_open_to_collab,
    follower_count: user.follower_count ?? 0,
    post_count: user.post_count ?? 0,
    $createdAt: user.$createdAt,
    ...(isSelf || isAdmin ? { student_id: user.student_id } : {}),
    // phone / index number for self is only ever added by self-service endpoints, never here publicly
  };
}

export function currentUserPayload(user: Users) {
  return publicUser(user, user);
}
