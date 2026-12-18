import type { Users } from "./generated/appwrite/types";

/** Fields safe to send to the browser. student_id only ever leaves the server for the user themself. */
export function publicUser(user: Users, viewer: Users | null) {
  const isSelf = viewer?.$id === user.$id;
  const isAdmin = viewer?.role === "admin";
  return {
    $id: user.$id,
    username: user.username,
    display_name: user.display_name ?? "",
    avatar_url: user.avatar_url ?? "",
    banner_url: user.banner_url ?? "",
    bio: user.bio ?? "",
    skills: user.skills ?? [],
    github_username: user.github_username ?? "",
    portfolio_url: user.portfolio_url ?? "",
    looking_for: user.looking_for ?? "",
    pinned_post_id: user.pinned_post_id ?? "",
    role: user.role ?? "user",
    is_open_to_collab: !!user.is_open_to_collab,
    follower_count: user.follower_count ?? 0,
    post_count: user.post_count ?? 0,
    $createdAt: user.$createdAt,
    ...(isSelf ? { student_id: user.student_id } : {}),
    is_usted_verified: !!user.is_usted_verified,
    flair_level: user.flair_level ?? "",
    flair_dept: user.flair_dept ?? "",
    ...(isAdmin ? { is_bot: !!user.is_bot, bot_persona: user.bot_persona ?? "" } : {}),
    // phone / index number for self is only ever added by self-service endpoints, never here publicly
  };
}

/** Minimal safe author shape for named content. Never: student_id, phone, linked_github_account_id, emails. */
export interface PublicAuthor {
  $id: string;
  username: string;
  display_name: string;
  avatar_url: string;
  role: string;
  is_founder: boolean;
  is_usted_verified: boolean;
  flair_level: string;
  flair_dept: string;
  is_open_to_collab: boolean;
  skills: string[];
}

export function publicAuthor(user: Users | null | undefined): PublicAuthor | null {
  if (!user) return null;
  return {
    $id: user.$id,
    username: user.username,
    display_name: user.display_name ?? "",
    avatar_url: user.avatar_url ?? "",
    role: user.role ?? "user",
    is_founder: !!user.is_founder,
    is_usted_verified: !!user.is_usted_verified,
    flair_level: user.flair_level ?? "",
    flair_dept: user.flair_dept ?? "",
    is_open_to_collab: !!user.is_open_to_collab,
    skills: user.skills ?? [],
  };
}

export function currentUserPayload(user: Users) {
  return {
    ...publicUser(user, user),
    notify_secrets: user.notify_secrets ?? true,
    notify_community_posts: user.notify_community_posts ?? true,
  };
}
