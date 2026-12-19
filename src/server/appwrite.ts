import { Client, TablesDB, Storage, Users } from "node-appwrite";
import { databases } from "./generated/appwrite/index";
import { ENDPOINT, PROJECT_ID, API_KEY } from "./generated/appwrite/constants";

export const DB_ID = "ustedev_db";
export const AVATARS_BUCKET = "avatars";
export const AVATAR_BASE = `${ENDPOINT}/storage/buckets/${AVATARS_BUCKET}/files`;

const client = new Client()
  .setEndpoint(ENDPOINT)
  .setProject(PROJECT_ID)
  .setKey(API_KEY);

export const tablesDB = new TablesDB(client);
export const storage = new Storage(client);
export const usersAdmin = new Users(client);
export const db = databases.use("ustedev_db");
export const tables = {
  users: db.use("users"),
  communities: db.use("communities"),
  communityMembers: db.use("community_members"),
  follows: db.use("follows"),
  posts: db.use("posts"),
  secrets: db.use("secrets"),
  comments: db.use("comments"),
  votes: db.use("votes"),
  reports: db.use("reports"),
  bans: db.use("bans"),
  attachments: db.use("attachments"),
  notifications: db.use("notifications"),
  otpCodes: db.use("otp_codes"),
  rateLimits: db.use("rate_limits"),
  saves: db.use("saves"),
  hiddenItems: db.use("hidden_items"),
  postViews: db.use("post_views"),
  postViewsDaily: db.use("post_views_daily"),
  profileViews: db.use("profile_views"),
  pushDevices: db.use("push_devices"),
  botLogs: db.use("bot_logs"),
  botSettings: db.use("bot_settings"),
  botSchedule: db.use("bot_schedule"),
  collabTasks: db.use("collab_tasks"),
  announcements: db.use("announcements"),
  // Anonymity upgrade (server-only: never query from client components/pages props)
  sealedPostAuthors: db.use("sealed_post_authors"),
  sealedCommentAuthors: db.use("sealed_comment_authors"),
  sealedThreadAliases: db.use("sealed_thread_aliases"),
  aliasNames: db.use("alias_names"),
  userRisk: db.use("user_risk"),
  unsealAuditLog: db.use("unseal_audit_log"),
  appConfig: db.use("app_config"),
  impersonationLogs: db.use("impersonation_logs"),
};
export const ATTACHMENTS_BUCKET = "attachments";
export { ENDPOINT, PROJECT_ID };
