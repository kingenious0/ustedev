import { type Models } from 'node-appwrite';

export enum UsersRole {
    USER = "user",
    ADMIN = "admin"
}

export enum PostsType {
    PROJECT = "project",
    DISCUSSION = "discussion",
    POST = "post",
    POLL = "poll",
    QUESTION = "question"
}

export enum PostsCollabIntent {
    NONE = "none",
    SEEKING_TEAMMATES = "seeking_teammates",
    SEEKING_TEAM = "seeking_team"
}

export enum PostsStatus {
    SHIPPED = "shipped",
    IN_PROGRESS = "in_progress",
    ABANDONED = "abandoned"
}

export enum CommentsTargetType {
    POST = "post",
    SECRET = "secret"
}

export enum VotesTargetType {
    POST = "post",
    SECRET = "secret",
    COMMENT = "comment"
}

export enum ReportsTargetType {
    POST = "post",
    SECRET = "secret",
    COMMENT = "comment"
}

export enum ReportsStatus {
    PENDING = "pending",
    RESOLVED = "resolved",
    DISMISSED = "dismissed"
}

export enum AttachmentsTargetType {
    POST = "post",
    SECRET = "secret"
}

export enum AttachmentsKind {
    IMAGE = "image",
    FILE = "file"
}

export enum NotificationsType {
    REPLY = "reply",
    MENTION = "mention",
    COLLAB_REQUEST = "collab_request",
    MILESTONE = "milestone",
    SECRET_REPLY = "secret_reply",
    FOLLOW = "follow",
    COMMUNITY_POST = "community_post",
    SECRET_POST = "secret_post",
    ADMIN_REMOVED = "admin_removed"
}

export enum OtpCodesPurpose {
    VERIFY_PHONE = "verify_phone",
    RESET_PASSWORD = "reset_password"
}

export enum SavesTargetType {
    POST = "post",
    SECRET = "secret",
    COMMENT = "comment"
}

export enum HiddenItemsTargetType {
    POST = "post",
    SECRET = "secret",
    COMMENT = "comment"
}

export enum PushDevicesPlatform {
    ANDROID = "android",
    IOS = "ios"
}
export type UsersCreate = {
    "username": string;
    "username_lower": string;
    "student_id": string;
    "avatar_url"?: string;
    "avatar_file_id"?: string;
    "bio"?: string;
    "skills"?: string[] | null;
    "role"?: UsersRole;
    "is_open_to_collab"?: boolean;
    "follower_count"?: number;
    "post_count"?: number;
    "phone"?: string | null;
    "phone_verified"?: boolean;
    "shipped_count"?: number;
    "comments_count"?: number;
    "upvotes_received"?: number;
    "is_founder"?: boolean;
    "display_name"?: string;
    "banner_url"?: string;
    "banner_file_id"?: string;
    "github_username"?: string;
    "portfolio_url"?: string;
    "looking_for"?: string;
    "pinned_post_id"?: string;
    "notify_secrets"?: boolean;
    "notify_community_posts"?: boolean;
    "is_bot"?: boolean;
    "bot_persona"?: string;
    "is_usted_verified"?: boolean;
    "bot_paused"?: boolean;
    "flair_level"?: string;
    "flair_dept"?: string;
    "linked_github_account_id"?: string;
    "linked_google_account_id"?: string;
    "is_manual_persona"?: boolean;
}

export type Users = Models.Row & {
    "username": string;
    "username_lower": string;
    "student_id": string;
    "avatar_url"?: string;
    "avatar_file_id"?: string;
    "bio"?: string;
    "skills"?: string[] | null;
    "role"?: UsersRole;
    "is_open_to_collab"?: boolean;
    "follower_count"?: number;
    "post_count"?: number;
    "phone"?: string | null;
    "phone_verified"?: boolean;
    "shipped_count"?: number;
    "comments_count"?: number;
    "upvotes_received"?: number;
    "is_founder"?: boolean;
    "display_name"?: string;
    "banner_url"?: string;
    "banner_file_id"?: string;
    "github_username"?: string;
    "portfolio_url"?: string;
    "looking_for"?: string;
    "pinned_post_id"?: string;
    "notify_secrets"?: boolean;
    "notify_community_posts"?: boolean;
    "is_bot"?: boolean;
    "bot_persona"?: string;
    "is_usted_verified"?: boolean;
    "bot_paused"?: boolean;
    "flair_level"?: string;
    "flair_dept"?: string;
    "linked_github_account_id"?: string;
    "linked_google_account_id"?: string;
    "is_manual_persona"?: boolean;
}

export type CommunitiesCreate = {
    "name": string;
    "slug": string;
    "description"?: string;
    "member_count"?: number;
    "color"?: string;
    "created_by"?: string;
}

export type Communities = Models.Row & {
    "name": string;
    "slug": string;
    "description"?: string;
    "member_count"?: number;
    "color"?: string;
    "created_by"?: string;
}

export type CommunityMembersCreate = {
    "user_id": string;
    "community_id": string;
    "notify_new_posts"?: boolean;
    "role"?: string;
}

export type CommunityMembers = Models.Row & {
    "user_id": string;
    "community_id": string;
    "notify_new_posts"?: boolean;
    "role"?: string;
}

export type FollowsCreate = {
    "follower_id": string;
    "followee_id": string;
}

export type Follows = Models.Row & {
    "follower_id": string;
    "followee_id": string;
}

export type PostsCreate = {
    "author_id"?: string | null;
    "community_id"?: string;
    "type": PostsType;
    "title": string;
    "body"?: string;
    "tech_stack"?: string[] | null;
    "repo_url"?: string;
    "live_url"?: string;
    "looking_for"?: string;
    "collab_intent"?: PostsCollabIntent;
    "is_open_to_collab"?: boolean;
    "upvotes"?: number;
    "comment_count"?: number;
    "status"?: PostsStatus | null;
    "is_removed"?: boolean;
    "link_url"?: string | null;
    "edited_at"?: string | null;
    "attachment_ids"?: string[] | null;
    "repo_clicks"?: number;
    "compensation"?: string;
    "is_pinned"?: boolean;
    "pinned_at"?: string;
    "is_anonymous"?: boolean;
    "poll_options"?: string[] | null;
    "target_likes"?: number;
}

export type Posts = Models.Row & {
    "author_id"?: string | null;
    "community_id"?: string;
    "type": PostsType;
    "title": string;
    "body"?: string;
    "tech_stack"?: string[] | null;
    "repo_url"?: string;
    "live_url"?: string;
    "looking_for"?: string;
    "collab_intent"?: PostsCollabIntent;
    "is_open_to_collab"?: boolean;
    "upvotes"?: number;
    "comment_count"?: number;
    "status"?: PostsStatus | null;
    "is_removed"?: boolean;
    "link_url"?: string | null;
    "edited_at"?: string | null;
    "attachment_ids"?: string[] | null;
    "repo_clicks"?: number;
    "compensation"?: string;
    "is_pinned"?: boolean;
    "pinned_at"?: string;
    "is_anonymous"?: boolean;
    "poll_options"?: string[] | null;
    "target_likes"?: number;
}

export type SecretsCreate = {
    "author_id": string;
    "body": string;
    "upvotes"?: number;
    "comment_count"?: number;
    "is_removed"?: boolean;
    "attachment_ids"?: string[] | null;
}

export type Secrets = Models.Row & {
    "author_id": string;
    "body": string;
    "upvotes"?: number;
    "comment_count"?: number;
    "is_removed"?: boolean;
    "attachment_ids"?: string[] | null;
}

export type CommentsCreate = {
    "target_id": string;
    "target_type": CommentsTargetType;
    "author_id"?: string;
    "body": string;
    "is_anonymous"?: boolean;
    "parent_id"?: string;
    "is_removed"?: boolean;
    "score"?: number;
    "edited_at"?: string | null;
    "alias_name"?: string;
    "target_likes"?: number;
}

export type Comments = Models.Row & {
    "target_id": string;
    "target_type": CommentsTargetType;
    "author_id"?: string;
    "body": string;
    "is_anonymous"?: boolean;
    "parent_id"?: string;
    "is_removed"?: boolean;
    "score"?: number;
    "edited_at"?: string | null;
    "alias_name"?: string;
    "target_likes"?: number;
}

export type VotesCreate = {
    "voter_id": string;
    "target_id": string;
    "target_type"?: VotesTargetType;
    "value"?: number | null;
    "poll_option"?: number | null;
    "weight"?: number;
}

export type Votes = Models.Row & {
    "voter_id": string;
    "target_id": string;
    "target_type"?: VotesTargetType;
    "value"?: number | null;
    "poll_option"?: number | null;
    "weight"?: number;
}

export type ReportsCreate = {
    "reporter_id": string;
    "target_id": string;
    "target_type": ReportsTargetType;
    "reason": string;
    "note"?: string;
    "status"?: ReportsStatus;
    "action"?: string;
    "moderator_note"?: string;
    "reviewed_by"?: string;
}

export type Reports = Models.Row & {
    "reporter_id": string;
    "target_id": string;
    "target_type": ReportsTargetType;
    "reason": string;
    "note"?: string;
    "status"?: ReportsStatus;
    "action"?: string;
    "moderator_note"?: string;
    "reviewed_by"?: string;
}

export type BansCreate = {
    "user_id": string;
    "reason"?: string;
    "banned_by": string;
    "is_active"?: boolean;
}

export type Bans = Models.Row & {
    "user_id": string;
    "reason"?: string;
    "banned_by": string;
    "is_active"?: boolean;
}

export type AttachmentsCreate = {
    "file_id": string;
    "target_id"?: string;
    "target_type"?: AttachmentsTargetType;
    "name": string;
    "mime": string;
    "size"?: number;
    "kind": AttachmentsKind;
    "uploader_id": string;
}

export type Attachments = Models.Row & {
    "file_id": string;
    "target_id"?: string;
    "target_type"?: AttachmentsTargetType;
    "name": string;
    "mime": string;
    "size"?: number;
    "kind": AttachmentsKind;
    "uploader_id": string;
}

export type NotificationsCreate = {
    "recipient_id": string;
    "actor_id"?: string;
    "type"?: NotificationsType;
    "target_type"?: string;
    "target_id"?: string;
    "preview"?: string;
    "is_read"?: boolean;
}

export type Notifications = Models.Row & {
    "recipient_id": string;
    "actor_id"?: string;
    "type"?: NotificationsType;
    "target_type"?: string;
    "target_id"?: string;
    "preview"?: string;
    "is_read"?: boolean;
}

export type OtpCodesCreate = {
    "user_id": string;
    "phone": string;
    "purpose": OtpCodesPurpose;
    "code_hash": string;
    "expires_at": string;
    "attempts"?: number;
    "consumed"?: boolean;
}

export type OtpCodes = Models.Row & {
    "user_id": string;
    "phone": string;
    "purpose": OtpCodesPurpose;
    "code_hash": string;
    "expires_at": string;
    "attempts"?: number;
    "consumed"?: boolean;
}

export type RateLimitsCreate = {
    "rkey": string;
    "window_start": string;
    "hits"?: number;
}

export type RateLimits = Models.Row & {
    "rkey": string;
    "window_start": string;
    "hits"?: number;
}

export type SavesCreate = {
    "user_id": string;
    "target_type"?: SavesTargetType;
    "target_id": string;
}

export type Saves = Models.Row & {
    "user_id": string;
    "target_type"?: SavesTargetType;
    "target_id": string;
}

export type HiddenItemsCreate = {
    "user_id": string;
    "target_type": HiddenItemsTargetType;
    "target_id": string;
}

export type HiddenItems = Models.Row & {
    "user_id": string;
    "target_type": HiddenItemsTargetType;
    "target_id": string;
}

export type PostViewsCreate = {
    "post_id": string;
    "viewer_id": string;
}

export type PostViews = Models.Row & {
    "post_id": string;
    "viewer_id": string;
}

export type PostViewsDailyCreate = {
    "post_id": string;
    "day": string;
    "count"?: number;
}

export type PostViewsDaily = Models.Row & {
    "post_id": string;
    "day": string;
    "count"?: number;
}

export type ProfileViewsCreate = {
    "profile_user_id": string;
    "viewer_id": string;
    "day": string;
}

export type ProfileViews = Models.Row & {
    "profile_user_id": string;
    "viewer_id": string;
    "day": string;
}

export type PushDevicesCreate = {
    "user_id": string;
    "platform": PushDevicesPlatform;
    "token": string;
    "enabled"?: boolean;
    "last_seen_at"?: string;
}

export type PushDevices = Models.Row & {
    "user_id": string;
    "platform": PushDevicesPlatform;
    "token": string;
    "enabled"?: boolean;
    "last_seen_at"?: string;
}

export type BotLogsCreate = {
    "bot_user_id"?: string;
    "bot_username"?: string;
    "action"?: string;
    "target_type"?: string;
    "target_id"?: string;
    "detail"?: string;
    "weight"?: number;
    "display_name"?: string;
    "llm_model"?: string;
    "abstained"?: boolean;
    "parent_comment_id"?: string;
    "thread_post_id"?: string;
}

export type BotLogs = Models.Row & {
    "bot_user_id"?: string;
    "bot_username"?: string;
    "action"?: string;
    "target_type"?: string;
    "target_id"?: string;
    "detail"?: string;
    "weight"?: number;
    "display_name"?: string;
    "llm_model"?: string;
    "abstained"?: boolean;
    "parent_comment_id"?: string;
    "thread_post_id"?: string;
}

export type BotSettingsCreate = {
    "paused"?: boolean;
}

export type BotSettings = Models.Row & {
    "paused"?: boolean;
}

export type BotScheduleCreate = {
    "bot_user_id"?: string;
    "bot_username"?: string;
    "action"?: string;
    "payload"?: string;
    "due_at"?: string;
    "status"?: string;
}

export type BotSchedule = Models.Row & {
    "bot_user_id"?: string;
    "bot_username"?: string;
    "action"?: string;
    "payload"?: string;
    "due_at"?: string;
    "status"?: string;
}

export type CollabTasksCreate = {
    "post_id"?: string;
    "title"?: string;
    "claimed_by"?: string;
    "claimed_by_username"?: string;
    "status"?: string;
}

export type CollabTasks = Models.Row & {
    "post_id"?: string;
    "title"?: string;
    "claimed_by"?: string;
    "claimed_by_username"?: string;
    "status"?: string;
}

export type AnnouncementsCreate = {
    "title"?: string;
    "body"?: string;
    "is_active"?: boolean;
    "created_by"?: string;
}

export type Announcements = Models.Row & {
    "title"?: string;
    "body"?: string;
    "is_active"?: boolean;
    "created_by"?: string;
}

export type SealedPostAuthorsCreate = {
    "post_id": string;
    "author_id": string;
    "alias_name": string;
}

export type SealedPostAuthors = Models.Row & {
    "post_id": string;
    "author_id": string;
    "alias_name": string;
}

export type SealedCommentAuthorsCreate = {
    "comment_id": string;
    "author_id": string;
    "alias_name": string;
    "thread_post_id": string;
}

export type SealedCommentAuthors = Models.Row & {
    "comment_id": string;
    "author_id": string;
    "alias_name": string;
    "thread_post_id": string;
}

export type SealedThreadAliasesCreate = {
    "thread_post_id": string;
    "user_id": string;
    "alias_name": string;
}

export type SealedThreadAliases = Models.Row & {
    "thread_post_id": string;
    "user_id": string;
    "alias_name": string;
}

export type AliasNamesCreate = {
    "name": string;
    "is_active"?: boolean;
    "created_by"?: string;
}

export type AliasNames = Models.Row & {
    "name": string;
    "is_active"?: boolean;
    "created_by"?: string;
}

export type UserRiskCreate = {
    "user_id": string;
    "strikes"?: number;
    "banned_until"?: string;
}

export type UserRisk = Models.Row & {
    "user_id": string;
    "strikes"?: number;
    "banned_until"?: string;
}

export type UnsealAuditLogCreate = {
    "admin_id": string;
    "target_type": string;
    "target_id": string;
    "reason": string;
}

export type UnsealAuditLog = Models.Row & {
    "admin_id": string;
    "target_type": string;
    "target_id": string;
    "reason": string;
}

export type AppConfigCreate = {
    "key": string;
    "value_json": string;
}

export type AppConfig = Models.Row & {
    "key": string;
    "value_json": string;
}

export type ImpersonationLogsCreate = {
    "impersonated_by": string;
    "actor_id": string;
    "action": string;
    "target_id": string;
    "detail"?: string;
}

export type ImpersonationLogs = Models.Row & {
    "impersonated_by": string;
    "actor_id": string;
    "action": string;
    "target_id": string;
    "detail"?: string;
}

declare const __roleStringBrand: unique symbol;
export type RoleString = string & { readonly [__roleStringBrand]: never };

export type RoleBuilder = {
  any: () => RoleString;
  user: (userId: string, status?: string) => RoleString;
  users: (status?: string) => RoleString;
  guests: () => RoleString;
  team: (teamId: string, role?: string) => RoleString;
  member: (memberId: string) => RoleString;
  label: (label: string) => RoleString;
}

export type PermissionBuilder = {
  read: (role: RoleString) => string;
  write: (role: RoleString) => string;
  create: (role: RoleString) => string;
  update: (role: RoleString) => string;
  delete: (role: RoleString) => string;
}

export type PermissionCallback = (permission: PermissionBuilder, role: RoleBuilder) => string[];

export type QueryValue = string | number | boolean;

export type ExtractQueryValue<T> = T extends (infer U)[]
  ? U extends QueryValue ? U : never
  : T extends QueryValue | null ? NonNullable<T> : never;

export type QueryableKeys<T> = keyof T;

export type QueryBuilder<T> = {
  equal: <K extends QueryableKeys<T>>(field: K, value: ExtractQueryValue<T[K]>) => string;
  notEqual: <K extends QueryableKeys<T>>(field: K, value: ExtractQueryValue<T[K]>) => string;
  lessThan: <K extends QueryableKeys<T>>(field: K, value: ExtractQueryValue<T[K]>) => string;
  lessThanEqual: <K extends QueryableKeys<T>>(field: K, value: ExtractQueryValue<T[K]>) => string;
  greaterThan: <K extends QueryableKeys<T>>(field: K, value: ExtractQueryValue<T[K]>) => string;
  greaterThanEqual: <K extends QueryableKeys<T>>(field: K, value: ExtractQueryValue<T[K]>) => string;
  contains: <K extends QueryableKeys<T>>(field: K, value: ExtractQueryValue<T[K]>) => string;
  search: <K extends QueryableKeys<T>>(field: K, value: string) => string;
  isNull: <K extends QueryableKeys<T>>(field: K) => string;
  isNotNull: <K extends QueryableKeys<T>>(field: K) => string;
  startsWith: <K extends QueryableKeys<T>>(field: K, value: string) => string;
  endsWith: <K extends QueryableKeys<T>>(field: K, value: string) => string;
  between: <K extends QueryableKeys<T>>(field: K, start: ExtractQueryValue<T[K]>, end: ExtractQueryValue<T[K]>) => string;
  select: <K extends keyof T>(fields: K[]) => string;
  orderAsc: <K extends keyof T>(field: K) => string;
  orderDesc: <K extends keyof T>(field: K) => string;
  limit: (value: number) => string;
  offset: (value: number) => string;
  cursorAfter: (documentId: string) => string;
  cursorBefore: (documentId: string) => string;
  or: (...queries: string[]) => string;
  and: (...queries: string[]) => string;
}

export type DatabaseId = "ustedev_db";

export type DatabaseTableMap = {
  "ustedev_db": {
    "users": {
      create: (data: {
        "username": string;
        "username_lower": string;
        "student_id": string;
        "avatar_url"?: string;
        "avatar_file_id"?: string;
        "bio"?: string;
        "skills"?: string[] | null;
        "role"?: UsersRole;
        "is_open_to_collab"?: boolean;
        "follower_count"?: number;
        "post_count"?: number;
        "phone"?: string | null;
        "phone_verified"?: boolean;
        "shipped_count"?: number;
        "comments_count"?: number;
        "upvotes_received"?: number;
        "is_founder"?: boolean;
        "display_name"?: string;
        "banner_url"?: string;
        "banner_file_id"?: string;
        "github_username"?: string;
        "portfolio_url"?: string;
        "looking_for"?: string;
        "pinned_post_id"?: string;
        "notify_secrets"?: boolean;
        "notify_community_posts"?: boolean;
        "is_bot"?: boolean;
        "bot_persona"?: string;
        "is_usted_verified"?: boolean;
        "bot_paused"?: boolean;
        "flair_level"?: string;
        "flair_dept"?: string;
        "linked_github_account_id"?: string;
        "linked_google_account_id"?: string;
        "is_manual_persona"?: boolean;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Users>;
      get: (id: string) => Promise<Users>;
      update: (id: string, data: Partial<{
        "username": string;
        "username_lower": string;
        "student_id": string;
        "avatar_url"?: string;
        "avatar_file_id"?: string;
        "bio"?: string;
        "skills"?: string[] | null;
        "role"?: UsersRole;
        "is_open_to_collab"?: boolean;
        "follower_count"?: number;
        "post_count"?: number;
        "phone"?: string | null;
        "phone_verified"?: boolean;
        "shipped_count"?: number;
        "comments_count"?: number;
        "upvotes_received"?: number;
        "is_founder"?: boolean;
        "display_name"?: string;
        "banner_url"?: string;
        "banner_file_id"?: string;
        "github_username"?: string;
        "portfolio_url"?: string;
        "looking_for"?: string;
        "pinned_post_id"?: string;
        "notify_secrets"?: boolean;
        "notify_community_posts"?: boolean;
        "is_bot"?: boolean;
        "bot_persona"?: string;
        "is_usted_verified"?: boolean;
        "bot_paused"?: boolean;
        "flair_level"?: string;
        "flair_dept"?: string;
        "linked_github_account_id"?: string;
        "linked_google_account_id"?: string;
        "is_manual_persona"?: boolean;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Users>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; notEqual: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; lessThan: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; lessThanEqual: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; greaterThan: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; contains: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; search: <K extends QueryableKeys<Users>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Users>>(field: K) => string; isNotNull: <K extends QueryableKeys<Users>>(field: K) => string; startsWith: <K extends QueryableKeys<Users>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Users>>(field: K, value: string) => string; between: <K extends QueryableKeys<Users>>(field: K, start: ExtractQueryValue<Users[K]>, end: ExtractQueryValue<Users[K]>) => string; select: <K extends keyof Users>(fields: K[]) => string; orderAsc: <K extends keyof Users>(field: K) => string; orderDesc: <K extends keyof Users>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: Users[] }>;
      createMany: (rows: Array<{
        "username": string;
        "username_lower": string;
        "student_id": string;
        "avatar_url"?: string;
        "avatar_file_id"?: string;
        "bio"?: string;
        "skills"?: string[] | null;
        "role"?: UsersRole;
        "is_open_to_collab"?: boolean;
        "follower_count"?: number;
        "post_count"?: number;
        "phone"?: string | null;
        "phone_verified"?: boolean;
        "shipped_count"?: number;
        "comments_count"?: number;
        "upvotes_received"?: number;
        "is_founder"?: boolean;
        "display_name"?: string;
        "banner_url"?: string;
        "banner_file_id"?: string;
        "github_username"?: string;
        "portfolio_url"?: string;
        "looking_for"?: string;
        "pinned_post_id"?: string;
        "notify_secrets"?: boolean;
        "notify_community_posts"?: boolean;
        "is_bot"?: boolean;
        "bot_persona"?: string;
        "is_usted_verified"?: boolean;
        "bot_paused"?: boolean;
        "flair_level"?: string;
        "flair_dept"?: string;
        "linked_github_account_id"?: string;
        "linked_google_account_id"?: string;
        "is_manual_persona"?: boolean;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: Users[] }>;
      updateMany: (data: Partial<{
        "username": string;
        "username_lower": string;
        "student_id": string;
        "avatar_url"?: string;
        "avatar_file_id"?: string;
        "bio"?: string;
        "skills"?: string[] | null;
        "role"?: UsersRole;
        "is_open_to_collab"?: boolean;
        "follower_count"?: number;
        "post_count"?: number;
        "phone"?: string | null;
        "phone_verified"?: boolean;
        "shipped_count"?: number;
        "comments_count"?: number;
        "upvotes_received"?: number;
        "is_founder"?: boolean;
        "display_name"?: string;
        "banner_url"?: string;
        "banner_file_id"?: string;
        "github_username"?: string;
        "portfolio_url"?: string;
        "looking_for"?: string;
        "pinned_post_id"?: string;
        "notify_secrets"?: boolean;
        "notify_community_posts"?: boolean;
        "is_bot"?: boolean;
        "bot_persona"?: string;
        "is_usted_verified"?: boolean;
        "bot_paused"?: boolean;
        "flair_level"?: string;
        "flair_dept"?: string;
        "linked_github_account_id"?: string;
        "linked_google_account_id"?: string;
        "is_manual_persona"?: boolean;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; notEqual: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; lessThan: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; lessThanEqual: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; greaterThan: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; contains: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; search: <K extends QueryableKeys<Users>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Users>>(field: K) => string; isNotNull: <K extends QueryableKeys<Users>>(field: K) => string; startsWith: <K extends QueryableKeys<Users>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Users>>(field: K, value: string) => string; between: <K extends QueryableKeys<Users>>(field: K, start: ExtractQueryValue<Users[K]>, end: ExtractQueryValue<Users[K]>) => string; select: <K extends keyof Users>(fields: K[]) => string; orderAsc: <K extends keyof Users>(field: K) => string; orderDesc: <K extends keyof Users>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Users[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; notEqual: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; lessThan: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; lessThanEqual: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; greaterThan: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; contains: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; search: <K extends QueryableKeys<Users>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Users>>(field: K) => string; isNotNull: <K extends QueryableKeys<Users>>(field: K) => string; startsWith: <K extends QueryableKeys<Users>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Users>>(field: K, value: string) => string; between: <K extends QueryableKeys<Users>>(field: K, start: ExtractQueryValue<Users[K]>, end: ExtractQueryValue<Users[K]>) => string; select: <K extends keyof Users>(fields: K[]) => string; orderAsc: <K extends keyof Users>(field: K) => string; orderDesc: <K extends keyof Users>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Users[] }>;
    };
    "communities": {
      create: (data: {
        "name": string;
        "slug": string;
        "description"?: string;
        "member_count"?: number;
        "color"?: string;
        "created_by"?: string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Communities>;
      get: (id: string) => Promise<Communities>;
      update: (id: string, data: Partial<{
        "name": string;
        "slug": string;
        "description"?: string;
        "member_count"?: number;
        "color"?: string;
        "created_by"?: string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Communities>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; notEqual: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; lessThan: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; lessThanEqual: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; greaterThan: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; contains: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; search: <K extends QueryableKeys<Communities>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Communities>>(field: K) => string; isNotNull: <K extends QueryableKeys<Communities>>(field: K) => string; startsWith: <K extends QueryableKeys<Communities>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Communities>>(field: K, value: string) => string; between: <K extends QueryableKeys<Communities>>(field: K, start: ExtractQueryValue<Communities[K]>, end: ExtractQueryValue<Communities[K]>) => string; select: <K extends keyof Communities>(fields: K[]) => string; orderAsc: <K extends keyof Communities>(field: K) => string; orderDesc: <K extends keyof Communities>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: Communities[] }>;
      createMany: (rows: Array<{
        "name": string;
        "slug": string;
        "description"?: string;
        "member_count"?: number;
        "color"?: string;
        "created_by"?: string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: Communities[] }>;
      updateMany: (data: Partial<{
        "name": string;
        "slug": string;
        "description"?: string;
        "member_count"?: number;
        "color"?: string;
        "created_by"?: string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; notEqual: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; lessThan: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; lessThanEqual: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; greaterThan: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; contains: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; search: <K extends QueryableKeys<Communities>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Communities>>(field: K) => string; isNotNull: <K extends QueryableKeys<Communities>>(field: K) => string; startsWith: <K extends QueryableKeys<Communities>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Communities>>(field: K, value: string) => string; between: <K extends QueryableKeys<Communities>>(field: K, start: ExtractQueryValue<Communities[K]>, end: ExtractQueryValue<Communities[K]>) => string; select: <K extends keyof Communities>(fields: K[]) => string; orderAsc: <K extends keyof Communities>(field: K) => string; orderDesc: <K extends keyof Communities>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Communities[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; notEqual: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; lessThan: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; lessThanEqual: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; greaterThan: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; contains: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; search: <K extends QueryableKeys<Communities>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Communities>>(field: K) => string; isNotNull: <K extends QueryableKeys<Communities>>(field: K) => string; startsWith: <K extends QueryableKeys<Communities>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Communities>>(field: K, value: string) => string; between: <K extends QueryableKeys<Communities>>(field: K, start: ExtractQueryValue<Communities[K]>, end: ExtractQueryValue<Communities[K]>) => string; select: <K extends keyof Communities>(fields: K[]) => string; orderAsc: <K extends keyof Communities>(field: K) => string; orderDesc: <K extends keyof Communities>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Communities[] }>;
    };
    "community_members": {
      create: (data: {
        "user_id": string;
        "community_id": string;
        "notify_new_posts"?: boolean;
        "role"?: string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<CommunityMembers>;
      get: (id: string) => Promise<CommunityMembers>;
      update: (id: string, data: Partial<{
        "user_id": string;
        "community_id": string;
        "notify_new_posts"?: boolean;
        "role"?: string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<CommunityMembers>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; notEqual: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; lessThan: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; lessThanEqual: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; greaterThan: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; greaterThanEqual: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; contains: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; search: <K extends QueryableKeys<CommunityMembers>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<CommunityMembers>>(field: K) => string; isNotNull: <K extends QueryableKeys<CommunityMembers>>(field: K) => string; startsWith: <K extends QueryableKeys<CommunityMembers>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<CommunityMembers>>(field: K, value: string) => string; between: <K extends QueryableKeys<CommunityMembers>>(field: K, start: ExtractQueryValue<CommunityMembers[K]>, end: ExtractQueryValue<CommunityMembers[K]>) => string; select: <K extends keyof CommunityMembers>(fields: K[]) => string; orderAsc: <K extends keyof CommunityMembers>(field: K) => string; orderDesc: <K extends keyof CommunityMembers>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: CommunityMembers[] }>;
      createMany: (rows: Array<{
        "user_id": string;
        "community_id": string;
        "notify_new_posts"?: boolean;
        "role"?: string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: CommunityMembers[] }>;
      updateMany: (data: Partial<{
        "user_id": string;
        "community_id": string;
        "notify_new_posts"?: boolean;
        "role"?: string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; notEqual: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; lessThan: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; lessThanEqual: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; greaterThan: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; greaterThanEqual: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; contains: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; search: <K extends QueryableKeys<CommunityMembers>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<CommunityMembers>>(field: K) => string; isNotNull: <K extends QueryableKeys<CommunityMembers>>(field: K) => string; startsWith: <K extends QueryableKeys<CommunityMembers>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<CommunityMembers>>(field: K, value: string) => string; between: <K extends QueryableKeys<CommunityMembers>>(field: K, start: ExtractQueryValue<CommunityMembers[K]>, end: ExtractQueryValue<CommunityMembers[K]>) => string; select: <K extends keyof CommunityMembers>(fields: K[]) => string; orderAsc: <K extends keyof CommunityMembers>(field: K) => string; orderDesc: <K extends keyof CommunityMembers>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: CommunityMembers[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; notEqual: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; lessThan: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; lessThanEqual: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; greaterThan: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; greaterThanEqual: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; contains: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; search: <K extends QueryableKeys<CommunityMembers>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<CommunityMembers>>(field: K) => string; isNotNull: <K extends QueryableKeys<CommunityMembers>>(field: K) => string; startsWith: <K extends QueryableKeys<CommunityMembers>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<CommunityMembers>>(field: K, value: string) => string; between: <K extends QueryableKeys<CommunityMembers>>(field: K, start: ExtractQueryValue<CommunityMembers[K]>, end: ExtractQueryValue<CommunityMembers[K]>) => string; select: <K extends keyof CommunityMembers>(fields: K[]) => string; orderAsc: <K extends keyof CommunityMembers>(field: K) => string; orderDesc: <K extends keyof CommunityMembers>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: CommunityMembers[] }>;
    };
    "follows": {
      create: (data: {
        "follower_id": string;
        "followee_id": string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Follows>;
      get: (id: string) => Promise<Follows>;
      update: (id: string, data: Partial<{
        "follower_id": string;
        "followee_id": string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Follows>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; notEqual: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; lessThan: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; lessThanEqual: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; greaterThan: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; contains: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; search: <K extends QueryableKeys<Follows>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Follows>>(field: K) => string; isNotNull: <K extends QueryableKeys<Follows>>(field: K) => string; startsWith: <K extends QueryableKeys<Follows>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Follows>>(field: K, value: string) => string; between: <K extends QueryableKeys<Follows>>(field: K, start: ExtractQueryValue<Follows[K]>, end: ExtractQueryValue<Follows[K]>) => string; select: <K extends keyof Follows>(fields: K[]) => string; orderAsc: <K extends keyof Follows>(field: K) => string; orderDesc: <K extends keyof Follows>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: Follows[] }>;
      createMany: (rows: Array<{
        "follower_id": string;
        "followee_id": string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: Follows[] }>;
      updateMany: (data: Partial<{
        "follower_id": string;
        "followee_id": string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; notEqual: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; lessThan: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; lessThanEqual: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; greaterThan: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; contains: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; search: <K extends QueryableKeys<Follows>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Follows>>(field: K) => string; isNotNull: <K extends QueryableKeys<Follows>>(field: K) => string; startsWith: <K extends QueryableKeys<Follows>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Follows>>(field: K, value: string) => string; between: <K extends QueryableKeys<Follows>>(field: K, start: ExtractQueryValue<Follows[K]>, end: ExtractQueryValue<Follows[K]>) => string; select: <K extends keyof Follows>(fields: K[]) => string; orderAsc: <K extends keyof Follows>(field: K) => string; orderDesc: <K extends keyof Follows>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Follows[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; notEqual: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; lessThan: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; lessThanEqual: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; greaterThan: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; contains: <K extends QueryableKeys<Follows>>(field: K, value: ExtractQueryValue<Follows[K]>) => string; search: <K extends QueryableKeys<Follows>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Follows>>(field: K) => string; isNotNull: <K extends QueryableKeys<Follows>>(field: K) => string; startsWith: <K extends QueryableKeys<Follows>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Follows>>(field: K, value: string) => string; between: <K extends QueryableKeys<Follows>>(field: K, start: ExtractQueryValue<Follows[K]>, end: ExtractQueryValue<Follows[K]>) => string; select: <K extends keyof Follows>(fields: K[]) => string; orderAsc: <K extends keyof Follows>(field: K) => string; orderDesc: <K extends keyof Follows>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Follows[] }>;
    };
    "posts": {
      create: (data: {
        "author_id"?: string | null;
        "community_id"?: string;
        "type": PostsType;
        "title": string;
        "body"?: string;
        "tech_stack"?: string[] | null;
        "repo_url"?: string;
        "live_url"?: string;
        "looking_for"?: string;
        "collab_intent"?: PostsCollabIntent;
        "is_open_to_collab"?: boolean;
        "upvotes"?: number;
        "comment_count"?: number;
        "status"?: PostsStatus | null;
        "is_removed"?: boolean;
        "link_url"?: string | null;
        "edited_at"?: string | null;
        "attachment_ids"?: string[] | null;
        "repo_clicks"?: number;
        "compensation"?: string;
        "is_pinned"?: boolean;
        "pinned_at"?: string;
        "is_anonymous"?: boolean;
        "poll_options"?: string[] | null;
        "target_likes"?: number;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Posts>;
      get: (id: string) => Promise<Posts>;
      update: (id: string, data: Partial<{
        "author_id"?: string | null;
        "community_id"?: string;
        "type": PostsType;
        "title": string;
        "body"?: string;
        "tech_stack"?: string[] | null;
        "repo_url"?: string;
        "live_url"?: string;
        "looking_for"?: string;
        "collab_intent"?: PostsCollabIntent;
        "is_open_to_collab"?: boolean;
        "upvotes"?: number;
        "comment_count"?: number;
        "status"?: PostsStatus | null;
        "is_removed"?: boolean;
        "link_url"?: string | null;
        "edited_at"?: string | null;
        "attachment_ids"?: string[] | null;
        "repo_clicks"?: number;
        "compensation"?: string;
        "is_pinned"?: boolean;
        "pinned_at"?: string;
        "is_anonymous"?: boolean;
        "poll_options"?: string[] | null;
        "target_likes"?: number;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Posts>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; notEqual: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; lessThan: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; lessThanEqual: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; greaterThan: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; contains: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; search: <K extends QueryableKeys<Posts>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Posts>>(field: K) => string; isNotNull: <K extends QueryableKeys<Posts>>(field: K) => string; startsWith: <K extends QueryableKeys<Posts>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Posts>>(field: K, value: string) => string; between: <K extends QueryableKeys<Posts>>(field: K, start: ExtractQueryValue<Posts[K]>, end: ExtractQueryValue<Posts[K]>) => string; select: <K extends keyof Posts>(fields: K[]) => string; orderAsc: <K extends keyof Posts>(field: K) => string; orderDesc: <K extends keyof Posts>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: Posts[] }>;
      createMany: (rows: Array<{
        "author_id"?: string | null;
        "community_id"?: string;
        "type": PostsType;
        "title": string;
        "body"?: string;
        "tech_stack"?: string[] | null;
        "repo_url"?: string;
        "live_url"?: string;
        "looking_for"?: string;
        "collab_intent"?: PostsCollabIntent;
        "is_open_to_collab"?: boolean;
        "upvotes"?: number;
        "comment_count"?: number;
        "status"?: PostsStatus | null;
        "is_removed"?: boolean;
        "link_url"?: string | null;
        "edited_at"?: string | null;
        "attachment_ids"?: string[] | null;
        "repo_clicks"?: number;
        "compensation"?: string;
        "is_pinned"?: boolean;
        "pinned_at"?: string;
        "is_anonymous"?: boolean;
        "poll_options"?: string[] | null;
        "target_likes"?: number;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: Posts[] }>;
      updateMany: (data: Partial<{
        "author_id"?: string | null;
        "community_id"?: string;
        "type": PostsType;
        "title": string;
        "body"?: string;
        "tech_stack"?: string[] | null;
        "repo_url"?: string;
        "live_url"?: string;
        "looking_for"?: string;
        "collab_intent"?: PostsCollabIntent;
        "is_open_to_collab"?: boolean;
        "upvotes"?: number;
        "comment_count"?: number;
        "status"?: PostsStatus | null;
        "is_removed"?: boolean;
        "link_url"?: string | null;
        "edited_at"?: string | null;
        "attachment_ids"?: string[] | null;
        "repo_clicks"?: number;
        "compensation"?: string;
        "is_pinned"?: boolean;
        "pinned_at"?: string;
        "is_anonymous"?: boolean;
        "poll_options"?: string[] | null;
        "target_likes"?: number;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; notEqual: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; lessThan: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; lessThanEqual: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; greaterThan: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; contains: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; search: <K extends QueryableKeys<Posts>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Posts>>(field: K) => string; isNotNull: <K extends QueryableKeys<Posts>>(field: K) => string; startsWith: <K extends QueryableKeys<Posts>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Posts>>(field: K, value: string) => string; between: <K extends QueryableKeys<Posts>>(field: K, start: ExtractQueryValue<Posts[K]>, end: ExtractQueryValue<Posts[K]>) => string; select: <K extends keyof Posts>(fields: K[]) => string; orderAsc: <K extends keyof Posts>(field: K) => string; orderDesc: <K extends keyof Posts>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Posts[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; notEqual: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; lessThan: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; lessThanEqual: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; greaterThan: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; contains: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; search: <K extends QueryableKeys<Posts>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Posts>>(field: K) => string; isNotNull: <K extends QueryableKeys<Posts>>(field: K) => string; startsWith: <K extends QueryableKeys<Posts>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Posts>>(field: K, value: string) => string; between: <K extends QueryableKeys<Posts>>(field: K, start: ExtractQueryValue<Posts[K]>, end: ExtractQueryValue<Posts[K]>) => string; select: <K extends keyof Posts>(fields: K[]) => string; orderAsc: <K extends keyof Posts>(field: K) => string; orderDesc: <K extends keyof Posts>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Posts[] }>;
    };
    "secrets": {
      create: (data: {
        "author_id": string;
        "body": string;
        "upvotes"?: number;
        "comment_count"?: number;
        "is_removed"?: boolean;
        "attachment_ids"?: string[] | null;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Secrets>;
      get: (id: string) => Promise<Secrets>;
      update: (id: string, data: Partial<{
        "author_id": string;
        "body": string;
        "upvotes"?: number;
        "comment_count"?: number;
        "is_removed"?: boolean;
        "attachment_ids"?: string[] | null;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Secrets>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; notEqual: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; lessThan: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; lessThanEqual: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; greaterThan: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; contains: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; search: <K extends QueryableKeys<Secrets>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Secrets>>(field: K) => string; isNotNull: <K extends QueryableKeys<Secrets>>(field: K) => string; startsWith: <K extends QueryableKeys<Secrets>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Secrets>>(field: K, value: string) => string; between: <K extends QueryableKeys<Secrets>>(field: K, start: ExtractQueryValue<Secrets[K]>, end: ExtractQueryValue<Secrets[K]>) => string; select: <K extends keyof Secrets>(fields: K[]) => string; orderAsc: <K extends keyof Secrets>(field: K) => string; orderDesc: <K extends keyof Secrets>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: Secrets[] }>;
      createMany: (rows: Array<{
        "author_id": string;
        "body": string;
        "upvotes"?: number;
        "comment_count"?: number;
        "is_removed"?: boolean;
        "attachment_ids"?: string[] | null;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: Secrets[] }>;
      updateMany: (data: Partial<{
        "author_id": string;
        "body": string;
        "upvotes"?: number;
        "comment_count"?: number;
        "is_removed"?: boolean;
        "attachment_ids"?: string[] | null;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; notEqual: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; lessThan: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; lessThanEqual: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; greaterThan: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; contains: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; search: <K extends QueryableKeys<Secrets>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Secrets>>(field: K) => string; isNotNull: <K extends QueryableKeys<Secrets>>(field: K) => string; startsWith: <K extends QueryableKeys<Secrets>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Secrets>>(field: K, value: string) => string; between: <K extends QueryableKeys<Secrets>>(field: K, start: ExtractQueryValue<Secrets[K]>, end: ExtractQueryValue<Secrets[K]>) => string; select: <K extends keyof Secrets>(fields: K[]) => string; orderAsc: <K extends keyof Secrets>(field: K) => string; orderDesc: <K extends keyof Secrets>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Secrets[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; notEqual: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; lessThan: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; lessThanEqual: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; greaterThan: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; contains: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; search: <K extends QueryableKeys<Secrets>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Secrets>>(field: K) => string; isNotNull: <K extends QueryableKeys<Secrets>>(field: K) => string; startsWith: <K extends QueryableKeys<Secrets>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Secrets>>(field: K, value: string) => string; between: <K extends QueryableKeys<Secrets>>(field: K, start: ExtractQueryValue<Secrets[K]>, end: ExtractQueryValue<Secrets[K]>) => string; select: <K extends keyof Secrets>(fields: K[]) => string; orderAsc: <K extends keyof Secrets>(field: K) => string; orderDesc: <K extends keyof Secrets>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Secrets[] }>;
    };
    "comments": {
      create: (data: {
        "target_id": string;
        "target_type": CommentsTargetType;
        "author_id"?: string;
        "body": string;
        "is_anonymous"?: boolean;
        "parent_id"?: string;
        "is_removed"?: boolean;
        "score"?: number;
        "edited_at"?: string | null;
        "alias_name"?: string;
        "target_likes"?: number;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Comments>;
      get: (id: string) => Promise<Comments>;
      update: (id: string, data: Partial<{
        "target_id": string;
        "target_type": CommentsTargetType;
        "author_id"?: string;
        "body": string;
        "is_anonymous"?: boolean;
        "parent_id"?: string;
        "is_removed"?: boolean;
        "score"?: number;
        "edited_at"?: string | null;
        "alias_name"?: string;
        "target_likes"?: number;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Comments>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; notEqual: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; lessThan: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; lessThanEqual: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; greaterThan: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; contains: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; search: <K extends QueryableKeys<Comments>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Comments>>(field: K) => string; isNotNull: <K extends QueryableKeys<Comments>>(field: K) => string; startsWith: <K extends QueryableKeys<Comments>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Comments>>(field: K, value: string) => string; between: <K extends QueryableKeys<Comments>>(field: K, start: ExtractQueryValue<Comments[K]>, end: ExtractQueryValue<Comments[K]>) => string; select: <K extends keyof Comments>(fields: K[]) => string; orderAsc: <K extends keyof Comments>(field: K) => string; orderDesc: <K extends keyof Comments>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: Comments[] }>;
      createMany: (rows: Array<{
        "target_id": string;
        "target_type": CommentsTargetType;
        "author_id"?: string;
        "body": string;
        "is_anonymous"?: boolean;
        "parent_id"?: string;
        "is_removed"?: boolean;
        "score"?: number;
        "edited_at"?: string | null;
        "alias_name"?: string;
        "target_likes"?: number;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: Comments[] }>;
      updateMany: (data: Partial<{
        "target_id": string;
        "target_type": CommentsTargetType;
        "author_id"?: string;
        "body": string;
        "is_anonymous"?: boolean;
        "parent_id"?: string;
        "is_removed"?: boolean;
        "score"?: number;
        "edited_at"?: string | null;
        "alias_name"?: string;
        "target_likes"?: number;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; notEqual: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; lessThan: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; lessThanEqual: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; greaterThan: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; contains: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; search: <K extends QueryableKeys<Comments>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Comments>>(field: K) => string; isNotNull: <K extends QueryableKeys<Comments>>(field: K) => string; startsWith: <K extends QueryableKeys<Comments>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Comments>>(field: K, value: string) => string; between: <K extends QueryableKeys<Comments>>(field: K, start: ExtractQueryValue<Comments[K]>, end: ExtractQueryValue<Comments[K]>) => string; select: <K extends keyof Comments>(fields: K[]) => string; orderAsc: <K extends keyof Comments>(field: K) => string; orderDesc: <K extends keyof Comments>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Comments[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; notEqual: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; lessThan: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; lessThanEqual: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; greaterThan: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; contains: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; search: <K extends QueryableKeys<Comments>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Comments>>(field: K) => string; isNotNull: <K extends QueryableKeys<Comments>>(field: K) => string; startsWith: <K extends QueryableKeys<Comments>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Comments>>(field: K, value: string) => string; between: <K extends QueryableKeys<Comments>>(field: K, start: ExtractQueryValue<Comments[K]>, end: ExtractQueryValue<Comments[K]>) => string; select: <K extends keyof Comments>(fields: K[]) => string; orderAsc: <K extends keyof Comments>(field: K) => string; orderDesc: <K extends keyof Comments>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Comments[] }>;
    };
    "votes": {
      create: (data: {
        "voter_id": string;
        "target_id": string;
        "target_type"?: VotesTargetType;
        "value"?: number | null;
        "poll_option"?: number | null;
        "weight"?: number;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Votes>;
      get: (id: string) => Promise<Votes>;
      update: (id: string, data: Partial<{
        "voter_id": string;
        "target_id": string;
        "target_type"?: VotesTargetType;
        "value"?: number | null;
        "poll_option"?: number | null;
        "weight"?: number;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Votes>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; notEqual: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; lessThan: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; lessThanEqual: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; greaterThan: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; contains: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; search: <K extends QueryableKeys<Votes>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Votes>>(field: K) => string; isNotNull: <K extends QueryableKeys<Votes>>(field: K) => string; startsWith: <K extends QueryableKeys<Votes>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Votes>>(field: K, value: string) => string; between: <K extends QueryableKeys<Votes>>(field: K, start: ExtractQueryValue<Votes[K]>, end: ExtractQueryValue<Votes[K]>) => string; select: <K extends keyof Votes>(fields: K[]) => string; orderAsc: <K extends keyof Votes>(field: K) => string; orderDesc: <K extends keyof Votes>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: Votes[] }>;
      createMany: (rows: Array<{
        "voter_id": string;
        "target_id": string;
        "target_type"?: VotesTargetType;
        "value"?: number | null;
        "poll_option"?: number | null;
        "weight"?: number;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: Votes[] }>;
      updateMany: (data: Partial<{
        "voter_id": string;
        "target_id": string;
        "target_type"?: VotesTargetType;
        "value"?: number | null;
        "poll_option"?: number | null;
        "weight"?: number;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; notEqual: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; lessThan: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; lessThanEqual: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; greaterThan: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; contains: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; search: <K extends QueryableKeys<Votes>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Votes>>(field: K) => string; isNotNull: <K extends QueryableKeys<Votes>>(field: K) => string; startsWith: <K extends QueryableKeys<Votes>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Votes>>(field: K, value: string) => string; between: <K extends QueryableKeys<Votes>>(field: K, start: ExtractQueryValue<Votes[K]>, end: ExtractQueryValue<Votes[K]>) => string; select: <K extends keyof Votes>(fields: K[]) => string; orderAsc: <K extends keyof Votes>(field: K) => string; orderDesc: <K extends keyof Votes>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Votes[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; notEqual: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; lessThan: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; lessThanEqual: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; greaterThan: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; contains: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; search: <K extends QueryableKeys<Votes>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Votes>>(field: K) => string; isNotNull: <K extends QueryableKeys<Votes>>(field: K) => string; startsWith: <K extends QueryableKeys<Votes>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Votes>>(field: K, value: string) => string; between: <K extends QueryableKeys<Votes>>(field: K, start: ExtractQueryValue<Votes[K]>, end: ExtractQueryValue<Votes[K]>) => string; select: <K extends keyof Votes>(fields: K[]) => string; orderAsc: <K extends keyof Votes>(field: K) => string; orderDesc: <K extends keyof Votes>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Votes[] }>;
    };
    "reports": {
      create: (data: {
        "reporter_id": string;
        "target_id": string;
        "target_type": ReportsTargetType;
        "reason": string;
        "note"?: string;
        "status"?: ReportsStatus;
        "action"?: string;
        "moderator_note"?: string;
        "reviewed_by"?: string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Reports>;
      get: (id: string) => Promise<Reports>;
      update: (id: string, data: Partial<{
        "reporter_id": string;
        "target_id": string;
        "target_type": ReportsTargetType;
        "reason": string;
        "note"?: string;
        "status"?: ReportsStatus;
        "action"?: string;
        "moderator_note"?: string;
        "reviewed_by"?: string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Reports>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; notEqual: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; lessThan: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; lessThanEqual: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; greaterThan: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; contains: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; search: <K extends QueryableKeys<Reports>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Reports>>(field: K) => string; isNotNull: <K extends QueryableKeys<Reports>>(field: K) => string; startsWith: <K extends QueryableKeys<Reports>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Reports>>(field: K, value: string) => string; between: <K extends QueryableKeys<Reports>>(field: K, start: ExtractQueryValue<Reports[K]>, end: ExtractQueryValue<Reports[K]>) => string; select: <K extends keyof Reports>(fields: K[]) => string; orderAsc: <K extends keyof Reports>(field: K) => string; orderDesc: <K extends keyof Reports>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: Reports[] }>;
      createMany: (rows: Array<{
        "reporter_id": string;
        "target_id": string;
        "target_type": ReportsTargetType;
        "reason": string;
        "note"?: string;
        "status"?: ReportsStatus;
        "action"?: string;
        "moderator_note"?: string;
        "reviewed_by"?: string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: Reports[] }>;
      updateMany: (data: Partial<{
        "reporter_id": string;
        "target_id": string;
        "target_type": ReportsTargetType;
        "reason": string;
        "note"?: string;
        "status"?: ReportsStatus;
        "action"?: string;
        "moderator_note"?: string;
        "reviewed_by"?: string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; notEqual: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; lessThan: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; lessThanEqual: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; greaterThan: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; contains: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; search: <K extends QueryableKeys<Reports>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Reports>>(field: K) => string; isNotNull: <K extends QueryableKeys<Reports>>(field: K) => string; startsWith: <K extends QueryableKeys<Reports>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Reports>>(field: K, value: string) => string; between: <K extends QueryableKeys<Reports>>(field: K, start: ExtractQueryValue<Reports[K]>, end: ExtractQueryValue<Reports[K]>) => string; select: <K extends keyof Reports>(fields: K[]) => string; orderAsc: <K extends keyof Reports>(field: K) => string; orderDesc: <K extends keyof Reports>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Reports[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; notEqual: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; lessThan: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; lessThanEqual: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; greaterThan: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; contains: <K extends QueryableKeys<Reports>>(field: K, value: ExtractQueryValue<Reports[K]>) => string; search: <K extends QueryableKeys<Reports>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Reports>>(field: K) => string; isNotNull: <K extends QueryableKeys<Reports>>(field: K) => string; startsWith: <K extends QueryableKeys<Reports>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Reports>>(field: K, value: string) => string; between: <K extends QueryableKeys<Reports>>(field: K, start: ExtractQueryValue<Reports[K]>, end: ExtractQueryValue<Reports[K]>) => string; select: <K extends keyof Reports>(fields: K[]) => string; orderAsc: <K extends keyof Reports>(field: K) => string; orderDesc: <K extends keyof Reports>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Reports[] }>;
    };
    "bans": {
      create: (data: {
        "user_id": string;
        "reason"?: string;
        "banned_by": string;
        "is_active"?: boolean;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Bans>;
      get: (id: string) => Promise<Bans>;
      update: (id: string, data: Partial<{
        "user_id": string;
        "reason"?: string;
        "banned_by": string;
        "is_active"?: boolean;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Bans>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; notEqual: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; lessThan: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; lessThanEqual: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; greaterThan: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; contains: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; search: <K extends QueryableKeys<Bans>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Bans>>(field: K) => string; isNotNull: <K extends QueryableKeys<Bans>>(field: K) => string; startsWith: <K extends QueryableKeys<Bans>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Bans>>(field: K, value: string) => string; between: <K extends QueryableKeys<Bans>>(field: K, start: ExtractQueryValue<Bans[K]>, end: ExtractQueryValue<Bans[K]>) => string; select: <K extends keyof Bans>(fields: K[]) => string; orderAsc: <K extends keyof Bans>(field: K) => string; orderDesc: <K extends keyof Bans>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: Bans[] }>;
      createMany: (rows: Array<{
        "user_id": string;
        "reason"?: string;
        "banned_by": string;
        "is_active"?: boolean;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: Bans[] }>;
      updateMany: (data: Partial<{
        "user_id": string;
        "reason"?: string;
        "banned_by": string;
        "is_active"?: boolean;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; notEqual: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; lessThan: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; lessThanEqual: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; greaterThan: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; contains: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; search: <K extends QueryableKeys<Bans>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Bans>>(field: K) => string; isNotNull: <K extends QueryableKeys<Bans>>(field: K) => string; startsWith: <K extends QueryableKeys<Bans>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Bans>>(field: K, value: string) => string; between: <K extends QueryableKeys<Bans>>(field: K, start: ExtractQueryValue<Bans[K]>, end: ExtractQueryValue<Bans[K]>) => string; select: <K extends keyof Bans>(fields: K[]) => string; orderAsc: <K extends keyof Bans>(field: K) => string; orderDesc: <K extends keyof Bans>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Bans[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; notEqual: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; lessThan: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; lessThanEqual: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; greaterThan: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; contains: <K extends QueryableKeys<Bans>>(field: K, value: ExtractQueryValue<Bans[K]>) => string; search: <K extends QueryableKeys<Bans>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Bans>>(field: K) => string; isNotNull: <K extends QueryableKeys<Bans>>(field: K) => string; startsWith: <K extends QueryableKeys<Bans>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Bans>>(field: K, value: string) => string; between: <K extends QueryableKeys<Bans>>(field: K, start: ExtractQueryValue<Bans[K]>, end: ExtractQueryValue<Bans[K]>) => string; select: <K extends keyof Bans>(fields: K[]) => string; orderAsc: <K extends keyof Bans>(field: K) => string; orderDesc: <K extends keyof Bans>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Bans[] }>;
    };
    "attachments": {
      create: (data: {
        "file_id": string;
        "target_id"?: string;
        "target_type"?: AttachmentsTargetType;
        "name": string;
        "mime": string;
        "size"?: number;
        "kind": AttachmentsKind;
        "uploader_id": string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Attachments>;
      get: (id: string) => Promise<Attachments>;
      update: (id: string, data: Partial<{
        "file_id": string;
        "target_id"?: string;
        "target_type"?: AttachmentsTargetType;
        "name": string;
        "mime": string;
        "size"?: number;
        "kind": AttachmentsKind;
        "uploader_id": string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Attachments>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; notEqual: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; lessThan: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; lessThanEqual: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; greaterThan: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; contains: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; search: <K extends QueryableKeys<Attachments>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Attachments>>(field: K) => string; isNotNull: <K extends QueryableKeys<Attachments>>(field: K) => string; startsWith: <K extends QueryableKeys<Attachments>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Attachments>>(field: K, value: string) => string; between: <K extends QueryableKeys<Attachments>>(field: K, start: ExtractQueryValue<Attachments[K]>, end: ExtractQueryValue<Attachments[K]>) => string; select: <K extends keyof Attachments>(fields: K[]) => string; orderAsc: <K extends keyof Attachments>(field: K) => string; orderDesc: <K extends keyof Attachments>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: Attachments[] }>;
      createMany: (rows: Array<{
        "file_id": string;
        "target_id"?: string;
        "target_type"?: AttachmentsTargetType;
        "name": string;
        "mime": string;
        "size"?: number;
        "kind": AttachmentsKind;
        "uploader_id": string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: Attachments[] }>;
      updateMany: (data: Partial<{
        "file_id": string;
        "target_id"?: string;
        "target_type"?: AttachmentsTargetType;
        "name": string;
        "mime": string;
        "size"?: number;
        "kind": AttachmentsKind;
        "uploader_id": string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; notEqual: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; lessThan: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; lessThanEqual: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; greaterThan: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; contains: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; search: <K extends QueryableKeys<Attachments>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Attachments>>(field: K) => string; isNotNull: <K extends QueryableKeys<Attachments>>(field: K) => string; startsWith: <K extends QueryableKeys<Attachments>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Attachments>>(field: K, value: string) => string; between: <K extends QueryableKeys<Attachments>>(field: K, start: ExtractQueryValue<Attachments[K]>, end: ExtractQueryValue<Attachments[K]>) => string; select: <K extends keyof Attachments>(fields: K[]) => string; orderAsc: <K extends keyof Attachments>(field: K) => string; orderDesc: <K extends keyof Attachments>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Attachments[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; notEqual: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; lessThan: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; lessThanEqual: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; greaterThan: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; contains: <K extends QueryableKeys<Attachments>>(field: K, value: ExtractQueryValue<Attachments[K]>) => string; search: <K extends QueryableKeys<Attachments>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Attachments>>(field: K) => string; isNotNull: <K extends QueryableKeys<Attachments>>(field: K) => string; startsWith: <K extends QueryableKeys<Attachments>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Attachments>>(field: K, value: string) => string; between: <K extends QueryableKeys<Attachments>>(field: K, start: ExtractQueryValue<Attachments[K]>, end: ExtractQueryValue<Attachments[K]>) => string; select: <K extends keyof Attachments>(fields: K[]) => string; orderAsc: <K extends keyof Attachments>(field: K) => string; orderDesc: <K extends keyof Attachments>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Attachments[] }>;
    };
    "notifications": {
      create: (data: {
        "recipient_id": string;
        "actor_id"?: string;
        "type"?: NotificationsType;
        "target_type"?: string;
        "target_id"?: string;
        "preview"?: string;
        "is_read"?: boolean;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Notifications>;
      get: (id: string) => Promise<Notifications>;
      update: (id: string, data: Partial<{
        "recipient_id": string;
        "actor_id"?: string;
        "type"?: NotificationsType;
        "target_type"?: string;
        "target_id"?: string;
        "preview"?: string;
        "is_read"?: boolean;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Notifications>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; notEqual: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; lessThan: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; lessThanEqual: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; greaterThan: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; contains: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; search: <K extends QueryableKeys<Notifications>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Notifications>>(field: K) => string; isNotNull: <K extends QueryableKeys<Notifications>>(field: K) => string; startsWith: <K extends QueryableKeys<Notifications>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Notifications>>(field: K, value: string) => string; between: <K extends QueryableKeys<Notifications>>(field: K, start: ExtractQueryValue<Notifications[K]>, end: ExtractQueryValue<Notifications[K]>) => string; select: <K extends keyof Notifications>(fields: K[]) => string; orderAsc: <K extends keyof Notifications>(field: K) => string; orderDesc: <K extends keyof Notifications>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: Notifications[] }>;
      createMany: (rows: Array<{
        "recipient_id": string;
        "actor_id"?: string;
        "type"?: NotificationsType;
        "target_type"?: string;
        "target_id"?: string;
        "preview"?: string;
        "is_read"?: boolean;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: Notifications[] }>;
      updateMany: (data: Partial<{
        "recipient_id": string;
        "actor_id"?: string;
        "type"?: NotificationsType;
        "target_type"?: string;
        "target_id"?: string;
        "preview"?: string;
        "is_read"?: boolean;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; notEqual: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; lessThan: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; lessThanEqual: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; greaterThan: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; contains: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; search: <K extends QueryableKeys<Notifications>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Notifications>>(field: K) => string; isNotNull: <K extends QueryableKeys<Notifications>>(field: K) => string; startsWith: <K extends QueryableKeys<Notifications>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Notifications>>(field: K, value: string) => string; between: <K extends QueryableKeys<Notifications>>(field: K, start: ExtractQueryValue<Notifications[K]>, end: ExtractQueryValue<Notifications[K]>) => string; select: <K extends keyof Notifications>(fields: K[]) => string; orderAsc: <K extends keyof Notifications>(field: K) => string; orderDesc: <K extends keyof Notifications>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Notifications[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; notEqual: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; lessThan: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; lessThanEqual: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; greaterThan: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; contains: <K extends QueryableKeys<Notifications>>(field: K, value: ExtractQueryValue<Notifications[K]>) => string; search: <K extends QueryableKeys<Notifications>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Notifications>>(field: K) => string; isNotNull: <K extends QueryableKeys<Notifications>>(field: K) => string; startsWith: <K extends QueryableKeys<Notifications>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Notifications>>(field: K, value: string) => string; between: <K extends QueryableKeys<Notifications>>(field: K, start: ExtractQueryValue<Notifications[K]>, end: ExtractQueryValue<Notifications[K]>) => string; select: <K extends keyof Notifications>(fields: K[]) => string; orderAsc: <K extends keyof Notifications>(field: K) => string; orderDesc: <K extends keyof Notifications>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Notifications[] }>;
    };
    "otp_codes": {
      create: (data: {
        "user_id": string;
        "phone": string;
        "purpose": OtpCodesPurpose;
        "code_hash": string;
        "expires_at": string;
        "attempts"?: number;
        "consumed"?: boolean;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<OtpCodes>;
      get: (id: string) => Promise<OtpCodes>;
      update: (id: string, data: Partial<{
        "user_id": string;
        "phone": string;
        "purpose": OtpCodesPurpose;
        "code_hash": string;
        "expires_at": string;
        "attempts"?: number;
        "consumed"?: boolean;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<OtpCodes>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; notEqual: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; lessThan: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; lessThanEqual: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; greaterThan: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; greaterThanEqual: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; contains: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; search: <K extends QueryableKeys<OtpCodes>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<OtpCodes>>(field: K) => string; isNotNull: <K extends QueryableKeys<OtpCodes>>(field: K) => string; startsWith: <K extends QueryableKeys<OtpCodes>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<OtpCodes>>(field: K, value: string) => string; between: <K extends QueryableKeys<OtpCodes>>(field: K, start: ExtractQueryValue<OtpCodes[K]>, end: ExtractQueryValue<OtpCodes[K]>) => string; select: <K extends keyof OtpCodes>(fields: K[]) => string; orderAsc: <K extends keyof OtpCodes>(field: K) => string; orderDesc: <K extends keyof OtpCodes>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: OtpCodes[] }>;
      createMany: (rows: Array<{
        "user_id": string;
        "phone": string;
        "purpose": OtpCodesPurpose;
        "code_hash": string;
        "expires_at": string;
        "attempts"?: number;
        "consumed"?: boolean;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: OtpCodes[] }>;
      updateMany: (data: Partial<{
        "user_id": string;
        "phone": string;
        "purpose": OtpCodesPurpose;
        "code_hash": string;
        "expires_at": string;
        "attempts"?: number;
        "consumed"?: boolean;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; notEqual: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; lessThan: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; lessThanEqual: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; greaterThan: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; greaterThanEqual: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; contains: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; search: <K extends QueryableKeys<OtpCodes>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<OtpCodes>>(field: K) => string; isNotNull: <K extends QueryableKeys<OtpCodes>>(field: K) => string; startsWith: <K extends QueryableKeys<OtpCodes>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<OtpCodes>>(field: K, value: string) => string; between: <K extends QueryableKeys<OtpCodes>>(field: K, start: ExtractQueryValue<OtpCodes[K]>, end: ExtractQueryValue<OtpCodes[K]>) => string; select: <K extends keyof OtpCodes>(fields: K[]) => string; orderAsc: <K extends keyof OtpCodes>(field: K) => string; orderDesc: <K extends keyof OtpCodes>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: OtpCodes[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; notEqual: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; lessThan: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; lessThanEqual: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; greaterThan: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; greaterThanEqual: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; contains: <K extends QueryableKeys<OtpCodes>>(field: K, value: ExtractQueryValue<OtpCodes[K]>) => string; search: <K extends QueryableKeys<OtpCodes>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<OtpCodes>>(field: K) => string; isNotNull: <K extends QueryableKeys<OtpCodes>>(field: K) => string; startsWith: <K extends QueryableKeys<OtpCodes>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<OtpCodes>>(field: K, value: string) => string; between: <K extends QueryableKeys<OtpCodes>>(field: K, start: ExtractQueryValue<OtpCodes[K]>, end: ExtractQueryValue<OtpCodes[K]>) => string; select: <K extends keyof OtpCodes>(fields: K[]) => string; orderAsc: <K extends keyof OtpCodes>(field: K) => string; orderDesc: <K extends keyof OtpCodes>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: OtpCodes[] }>;
    };
    "rate_limits": {
      create: (data: {
        "rkey": string;
        "window_start": string;
        "hits"?: number;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<RateLimits>;
      get: (id: string) => Promise<RateLimits>;
      update: (id: string, data: Partial<{
        "rkey": string;
        "window_start": string;
        "hits"?: number;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<RateLimits>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; notEqual: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; lessThan: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; lessThanEqual: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; greaterThan: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; greaterThanEqual: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; contains: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; search: <K extends QueryableKeys<RateLimits>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<RateLimits>>(field: K) => string; isNotNull: <K extends QueryableKeys<RateLimits>>(field: K) => string; startsWith: <K extends QueryableKeys<RateLimits>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<RateLimits>>(field: K, value: string) => string; between: <K extends QueryableKeys<RateLimits>>(field: K, start: ExtractQueryValue<RateLimits[K]>, end: ExtractQueryValue<RateLimits[K]>) => string; select: <K extends keyof RateLimits>(fields: K[]) => string; orderAsc: <K extends keyof RateLimits>(field: K) => string; orderDesc: <K extends keyof RateLimits>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: RateLimits[] }>;
      createMany: (rows: Array<{
        "rkey": string;
        "window_start": string;
        "hits"?: number;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: RateLimits[] }>;
      updateMany: (data: Partial<{
        "rkey": string;
        "window_start": string;
        "hits"?: number;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; notEqual: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; lessThan: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; lessThanEqual: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; greaterThan: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; greaterThanEqual: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; contains: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; search: <K extends QueryableKeys<RateLimits>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<RateLimits>>(field: K) => string; isNotNull: <K extends QueryableKeys<RateLimits>>(field: K) => string; startsWith: <K extends QueryableKeys<RateLimits>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<RateLimits>>(field: K, value: string) => string; between: <K extends QueryableKeys<RateLimits>>(field: K, start: ExtractQueryValue<RateLimits[K]>, end: ExtractQueryValue<RateLimits[K]>) => string; select: <K extends keyof RateLimits>(fields: K[]) => string; orderAsc: <K extends keyof RateLimits>(field: K) => string; orderDesc: <K extends keyof RateLimits>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: RateLimits[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; notEqual: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; lessThan: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; lessThanEqual: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; greaterThan: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; greaterThanEqual: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; contains: <K extends QueryableKeys<RateLimits>>(field: K, value: ExtractQueryValue<RateLimits[K]>) => string; search: <K extends QueryableKeys<RateLimits>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<RateLimits>>(field: K) => string; isNotNull: <K extends QueryableKeys<RateLimits>>(field: K) => string; startsWith: <K extends QueryableKeys<RateLimits>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<RateLimits>>(field: K, value: string) => string; between: <K extends QueryableKeys<RateLimits>>(field: K, start: ExtractQueryValue<RateLimits[K]>, end: ExtractQueryValue<RateLimits[K]>) => string; select: <K extends keyof RateLimits>(fields: K[]) => string; orderAsc: <K extends keyof RateLimits>(field: K) => string; orderDesc: <K extends keyof RateLimits>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: RateLimits[] }>;
    };
    "saves": {
      create: (data: {
        "user_id": string;
        "target_type"?: SavesTargetType;
        "target_id": string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Saves>;
      get: (id: string) => Promise<Saves>;
      update: (id: string, data: Partial<{
        "user_id": string;
        "target_type"?: SavesTargetType;
        "target_id": string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Saves>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; notEqual: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; lessThan: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; lessThanEqual: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; greaterThan: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; contains: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; search: <K extends QueryableKeys<Saves>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Saves>>(field: K) => string; isNotNull: <K extends QueryableKeys<Saves>>(field: K) => string; startsWith: <K extends QueryableKeys<Saves>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Saves>>(field: K, value: string) => string; between: <K extends QueryableKeys<Saves>>(field: K, start: ExtractQueryValue<Saves[K]>, end: ExtractQueryValue<Saves[K]>) => string; select: <K extends keyof Saves>(fields: K[]) => string; orderAsc: <K extends keyof Saves>(field: K) => string; orderDesc: <K extends keyof Saves>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: Saves[] }>;
      createMany: (rows: Array<{
        "user_id": string;
        "target_type"?: SavesTargetType;
        "target_id": string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: Saves[] }>;
      updateMany: (data: Partial<{
        "user_id": string;
        "target_type"?: SavesTargetType;
        "target_id": string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; notEqual: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; lessThan: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; lessThanEqual: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; greaterThan: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; contains: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; search: <K extends QueryableKeys<Saves>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Saves>>(field: K) => string; isNotNull: <K extends QueryableKeys<Saves>>(field: K) => string; startsWith: <K extends QueryableKeys<Saves>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Saves>>(field: K, value: string) => string; between: <K extends QueryableKeys<Saves>>(field: K, start: ExtractQueryValue<Saves[K]>, end: ExtractQueryValue<Saves[K]>) => string; select: <K extends keyof Saves>(fields: K[]) => string; orderAsc: <K extends keyof Saves>(field: K) => string; orderDesc: <K extends keyof Saves>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Saves[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; notEqual: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; lessThan: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; lessThanEqual: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; greaterThan: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; contains: <K extends QueryableKeys<Saves>>(field: K, value: ExtractQueryValue<Saves[K]>) => string; search: <K extends QueryableKeys<Saves>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Saves>>(field: K) => string; isNotNull: <K extends QueryableKeys<Saves>>(field: K) => string; startsWith: <K extends QueryableKeys<Saves>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Saves>>(field: K, value: string) => string; between: <K extends QueryableKeys<Saves>>(field: K, start: ExtractQueryValue<Saves[K]>, end: ExtractQueryValue<Saves[K]>) => string; select: <K extends keyof Saves>(fields: K[]) => string; orderAsc: <K extends keyof Saves>(field: K) => string; orderDesc: <K extends keyof Saves>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Saves[] }>;
    };
    "hidden_items": {
      create: (data: {
        "user_id": string;
        "target_type": HiddenItemsTargetType;
        "target_id": string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<HiddenItems>;
      get: (id: string) => Promise<HiddenItems>;
      update: (id: string, data: Partial<{
        "user_id": string;
        "target_type": HiddenItemsTargetType;
        "target_id": string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<HiddenItems>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; notEqual: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; lessThan: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; lessThanEqual: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; greaterThan: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; greaterThanEqual: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; contains: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; search: <K extends QueryableKeys<HiddenItems>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<HiddenItems>>(field: K) => string; isNotNull: <K extends QueryableKeys<HiddenItems>>(field: K) => string; startsWith: <K extends QueryableKeys<HiddenItems>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<HiddenItems>>(field: K, value: string) => string; between: <K extends QueryableKeys<HiddenItems>>(field: K, start: ExtractQueryValue<HiddenItems[K]>, end: ExtractQueryValue<HiddenItems[K]>) => string; select: <K extends keyof HiddenItems>(fields: K[]) => string; orderAsc: <K extends keyof HiddenItems>(field: K) => string; orderDesc: <K extends keyof HiddenItems>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: HiddenItems[] }>;
      createMany: (rows: Array<{
        "user_id": string;
        "target_type": HiddenItemsTargetType;
        "target_id": string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: HiddenItems[] }>;
      updateMany: (data: Partial<{
        "user_id": string;
        "target_type": HiddenItemsTargetType;
        "target_id": string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; notEqual: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; lessThan: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; lessThanEqual: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; greaterThan: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; greaterThanEqual: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; contains: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; search: <K extends QueryableKeys<HiddenItems>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<HiddenItems>>(field: K) => string; isNotNull: <K extends QueryableKeys<HiddenItems>>(field: K) => string; startsWith: <K extends QueryableKeys<HiddenItems>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<HiddenItems>>(field: K, value: string) => string; between: <K extends QueryableKeys<HiddenItems>>(field: K, start: ExtractQueryValue<HiddenItems[K]>, end: ExtractQueryValue<HiddenItems[K]>) => string; select: <K extends keyof HiddenItems>(fields: K[]) => string; orderAsc: <K extends keyof HiddenItems>(field: K) => string; orderDesc: <K extends keyof HiddenItems>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: HiddenItems[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; notEqual: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; lessThan: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; lessThanEqual: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; greaterThan: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; greaterThanEqual: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; contains: <K extends QueryableKeys<HiddenItems>>(field: K, value: ExtractQueryValue<HiddenItems[K]>) => string; search: <K extends QueryableKeys<HiddenItems>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<HiddenItems>>(field: K) => string; isNotNull: <K extends QueryableKeys<HiddenItems>>(field: K) => string; startsWith: <K extends QueryableKeys<HiddenItems>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<HiddenItems>>(field: K, value: string) => string; between: <K extends QueryableKeys<HiddenItems>>(field: K, start: ExtractQueryValue<HiddenItems[K]>, end: ExtractQueryValue<HiddenItems[K]>) => string; select: <K extends keyof HiddenItems>(fields: K[]) => string; orderAsc: <K extends keyof HiddenItems>(field: K) => string; orderDesc: <K extends keyof HiddenItems>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: HiddenItems[] }>;
    };
    "post_views": {
      create: (data: {
        "post_id": string;
        "viewer_id": string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<PostViews>;
      get: (id: string) => Promise<PostViews>;
      update: (id: string, data: Partial<{
        "post_id": string;
        "viewer_id": string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<PostViews>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; notEqual: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; lessThan: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; lessThanEqual: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; greaterThan: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; greaterThanEqual: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; contains: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; search: <K extends QueryableKeys<PostViews>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<PostViews>>(field: K) => string; isNotNull: <K extends QueryableKeys<PostViews>>(field: K) => string; startsWith: <K extends QueryableKeys<PostViews>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<PostViews>>(field: K, value: string) => string; between: <K extends QueryableKeys<PostViews>>(field: K, start: ExtractQueryValue<PostViews[K]>, end: ExtractQueryValue<PostViews[K]>) => string; select: <K extends keyof PostViews>(fields: K[]) => string; orderAsc: <K extends keyof PostViews>(field: K) => string; orderDesc: <K extends keyof PostViews>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: PostViews[] }>;
      createMany: (rows: Array<{
        "post_id": string;
        "viewer_id": string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: PostViews[] }>;
      updateMany: (data: Partial<{
        "post_id": string;
        "viewer_id": string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; notEqual: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; lessThan: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; lessThanEqual: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; greaterThan: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; greaterThanEqual: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; contains: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; search: <K extends QueryableKeys<PostViews>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<PostViews>>(field: K) => string; isNotNull: <K extends QueryableKeys<PostViews>>(field: K) => string; startsWith: <K extends QueryableKeys<PostViews>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<PostViews>>(field: K, value: string) => string; between: <K extends QueryableKeys<PostViews>>(field: K, start: ExtractQueryValue<PostViews[K]>, end: ExtractQueryValue<PostViews[K]>) => string; select: <K extends keyof PostViews>(fields: K[]) => string; orderAsc: <K extends keyof PostViews>(field: K) => string; orderDesc: <K extends keyof PostViews>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: PostViews[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; notEqual: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; lessThan: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; lessThanEqual: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; greaterThan: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; greaterThanEqual: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; contains: <K extends QueryableKeys<PostViews>>(field: K, value: ExtractQueryValue<PostViews[K]>) => string; search: <K extends QueryableKeys<PostViews>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<PostViews>>(field: K) => string; isNotNull: <K extends QueryableKeys<PostViews>>(field: K) => string; startsWith: <K extends QueryableKeys<PostViews>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<PostViews>>(field: K, value: string) => string; between: <K extends QueryableKeys<PostViews>>(field: K, start: ExtractQueryValue<PostViews[K]>, end: ExtractQueryValue<PostViews[K]>) => string; select: <K extends keyof PostViews>(fields: K[]) => string; orderAsc: <K extends keyof PostViews>(field: K) => string; orderDesc: <K extends keyof PostViews>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: PostViews[] }>;
    };
    "post_views_daily": {
      create: (data: {
        "post_id": string;
        "day": string;
        "count"?: number;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<PostViewsDaily>;
      get: (id: string) => Promise<PostViewsDaily>;
      update: (id: string, data: Partial<{
        "post_id": string;
        "day": string;
        "count"?: number;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<PostViewsDaily>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; notEqual: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; lessThan: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; lessThanEqual: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; greaterThan: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; greaterThanEqual: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; contains: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; search: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<PostViewsDaily>>(field: K) => string; isNotNull: <K extends QueryableKeys<PostViewsDaily>>(field: K) => string; startsWith: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: string) => string; between: <K extends QueryableKeys<PostViewsDaily>>(field: K, start: ExtractQueryValue<PostViewsDaily[K]>, end: ExtractQueryValue<PostViewsDaily[K]>) => string; select: <K extends keyof PostViewsDaily>(fields: K[]) => string; orderAsc: <K extends keyof PostViewsDaily>(field: K) => string; orderDesc: <K extends keyof PostViewsDaily>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: PostViewsDaily[] }>;
      createMany: (rows: Array<{
        "post_id": string;
        "day": string;
        "count"?: number;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: PostViewsDaily[] }>;
      updateMany: (data: Partial<{
        "post_id": string;
        "day": string;
        "count"?: number;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; notEqual: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; lessThan: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; lessThanEqual: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; greaterThan: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; greaterThanEqual: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; contains: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; search: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<PostViewsDaily>>(field: K) => string; isNotNull: <K extends QueryableKeys<PostViewsDaily>>(field: K) => string; startsWith: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: string) => string; between: <K extends QueryableKeys<PostViewsDaily>>(field: K, start: ExtractQueryValue<PostViewsDaily[K]>, end: ExtractQueryValue<PostViewsDaily[K]>) => string; select: <K extends keyof PostViewsDaily>(fields: K[]) => string; orderAsc: <K extends keyof PostViewsDaily>(field: K) => string; orderDesc: <K extends keyof PostViewsDaily>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: PostViewsDaily[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; notEqual: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; lessThan: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; lessThanEqual: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; greaterThan: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; greaterThanEqual: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; contains: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: ExtractQueryValue<PostViewsDaily[K]>) => string; search: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<PostViewsDaily>>(field: K) => string; isNotNull: <K extends QueryableKeys<PostViewsDaily>>(field: K) => string; startsWith: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<PostViewsDaily>>(field: K, value: string) => string; between: <K extends QueryableKeys<PostViewsDaily>>(field: K, start: ExtractQueryValue<PostViewsDaily[K]>, end: ExtractQueryValue<PostViewsDaily[K]>) => string; select: <K extends keyof PostViewsDaily>(fields: K[]) => string; orderAsc: <K extends keyof PostViewsDaily>(field: K) => string; orderDesc: <K extends keyof PostViewsDaily>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: PostViewsDaily[] }>;
    };
    "profile_views": {
      create: (data: {
        "profile_user_id": string;
        "viewer_id": string;
        "day": string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<ProfileViews>;
      get: (id: string) => Promise<ProfileViews>;
      update: (id: string, data: Partial<{
        "profile_user_id": string;
        "viewer_id": string;
        "day": string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<ProfileViews>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; notEqual: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; lessThan: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; lessThanEqual: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; greaterThan: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; greaterThanEqual: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; contains: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; search: <K extends QueryableKeys<ProfileViews>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<ProfileViews>>(field: K) => string; isNotNull: <K extends QueryableKeys<ProfileViews>>(field: K) => string; startsWith: <K extends QueryableKeys<ProfileViews>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<ProfileViews>>(field: K, value: string) => string; between: <K extends QueryableKeys<ProfileViews>>(field: K, start: ExtractQueryValue<ProfileViews[K]>, end: ExtractQueryValue<ProfileViews[K]>) => string; select: <K extends keyof ProfileViews>(fields: K[]) => string; orderAsc: <K extends keyof ProfileViews>(field: K) => string; orderDesc: <K extends keyof ProfileViews>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: ProfileViews[] }>;
      createMany: (rows: Array<{
        "profile_user_id": string;
        "viewer_id": string;
        "day": string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: ProfileViews[] }>;
      updateMany: (data: Partial<{
        "profile_user_id": string;
        "viewer_id": string;
        "day": string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; notEqual: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; lessThan: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; lessThanEqual: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; greaterThan: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; greaterThanEqual: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; contains: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; search: <K extends QueryableKeys<ProfileViews>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<ProfileViews>>(field: K) => string; isNotNull: <K extends QueryableKeys<ProfileViews>>(field: K) => string; startsWith: <K extends QueryableKeys<ProfileViews>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<ProfileViews>>(field: K, value: string) => string; between: <K extends QueryableKeys<ProfileViews>>(field: K, start: ExtractQueryValue<ProfileViews[K]>, end: ExtractQueryValue<ProfileViews[K]>) => string; select: <K extends keyof ProfileViews>(fields: K[]) => string; orderAsc: <K extends keyof ProfileViews>(field: K) => string; orderDesc: <K extends keyof ProfileViews>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: ProfileViews[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; notEqual: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; lessThan: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; lessThanEqual: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; greaterThan: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; greaterThanEqual: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; contains: <K extends QueryableKeys<ProfileViews>>(field: K, value: ExtractQueryValue<ProfileViews[K]>) => string; search: <K extends QueryableKeys<ProfileViews>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<ProfileViews>>(field: K) => string; isNotNull: <K extends QueryableKeys<ProfileViews>>(field: K) => string; startsWith: <K extends QueryableKeys<ProfileViews>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<ProfileViews>>(field: K, value: string) => string; between: <K extends QueryableKeys<ProfileViews>>(field: K, start: ExtractQueryValue<ProfileViews[K]>, end: ExtractQueryValue<ProfileViews[K]>) => string; select: <K extends keyof ProfileViews>(fields: K[]) => string; orderAsc: <K extends keyof ProfileViews>(field: K) => string; orderDesc: <K extends keyof ProfileViews>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: ProfileViews[] }>;
    };
    "push_devices": {
      create: (data: {
        "user_id": string;
        "platform": PushDevicesPlatform;
        "token": string;
        "enabled"?: boolean;
        "last_seen_at"?: string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<PushDevices>;
      get: (id: string) => Promise<PushDevices>;
      update: (id: string, data: Partial<{
        "user_id": string;
        "platform": PushDevicesPlatform;
        "token": string;
        "enabled"?: boolean;
        "last_seen_at"?: string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<PushDevices>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; notEqual: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; lessThan: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; lessThanEqual: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; greaterThan: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; greaterThanEqual: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; contains: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; search: <K extends QueryableKeys<PushDevices>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<PushDevices>>(field: K) => string; isNotNull: <K extends QueryableKeys<PushDevices>>(field: K) => string; startsWith: <K extends QueryableKeys<PushDevices>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<PushDevices>>(field: K, value: string) => string; between: <K extends QueryableKeys<PushDevices>>(field: K, start: ExtractQueryValue<PushDevices[K]>, end: ExtractQueryValue<PushDevices[K]>) => string; select: <K extends keyof PushDevices>(fields: K[]) => string; orderAsc: <K extends keyof PushDevices>(field: K) => string; orderDesc: <K extends keyof PushDevices>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: PushDevices[] }>;
      createMany: (rows: Array<{
        "user_id": string;
        "platform": PushDevicesPlatform;
        "token": string;
        "enabled"?: boolean;
        "last_seen_at"?: string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: PushDevices[] }>;
      updateMany: (data: Partial<{
        "user_id": string;
        "platform": PushDevicesPlatform;
        "token": string;
        "enabled"?: boolean;
        "last_seen_at"?: string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; notEqual: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; lessThan: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; lessThanEqual: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; greaterThan: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; greaterThanEqual: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; contains: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; search: <K extends QueryableKeys<PushDevices>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<PushDevices>>(field: K) => string; isNotNull: <K extends QueryableKeys<PushDevices>>(field: K) => string; startsWith: <K extends QueryableKeys<PushDevices>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<PushDevices>>(field: K, value: string) => string; between: <K extends QueryableKeys<PushDevices>>(field: K, start: ExtractQueryValue<PushDevices[K]>, end: ExtractQueryValue<PushDevices[K]>) => string; select: <K extends keyof PushDevices>(fields: K[]) => string; orderAsc: <K extends keyof PushDevices>(field: K) => string; orderDesc: <K extends keyof PushDevices>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: PushDevices[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; notEqual: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; lessThan: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; lessThanEqual: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; greaterThan: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; greaterThanEqual: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; contains: <K extends QueryableKeys<PushDevices>>(field: K, value: ExtractQueryValue<PushDevices[K]>) => string; search: <K extends QueryableKeys<PushDevices>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<PushDevices>>(field: K) => string; isNotNull: <K extends QueryableKeys<PushDevices>>(field: K) => string; startsWith: <K extends QueryableKeys<PushDevices>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<PushDevices>>(field: K, value: string) => string; between: <K extends QueryableKeys<PushDevices>>(field: K, start: ExtractQueryValue<PushDevices[K]>, end: ExtractQueryValue<PushDevices[K]>) => string; select: <K extends keyof PushDevices>(fields: K[]) => string; orderAsc: <K extends keyof PushDevices>(field: K) => string; orderDesc: <K extends keyof PushDevices>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: PushDevices[] }>;
    };
    "bot_logs": {
      create: (data: {
        "bot_user_id"?: string;
        "bot_username"?: string;
        "action"?: string;
        "target_type"?: string;
        "target_id"?: string;
        "detail"?: string;
        "weight"?: number;
        "display_name"?: string;
        "llm_model"?: string;
        "abstained"?: boolean;
        "parent_comment_id"?: string;
        "thread_post_id"?: string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<BotLogs>;
      get: (id: string) => Promise<BotLogs>;
      update: (id: string, data: Partial<{
        "bot_user_id"?: string;
        "bot_username"?: string;
        "action"?: string;
        "target_type"?: string;
        "target_id"?: string;
        "detail"?: string;
        "weight"?: number;
        "display_name"?: string;
        "llm_model"?: string;
        "abstained"?: boolean;
        "parent_comment_id"?: string;
        "thread_post_id"?: string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<BotLogs>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; notEqual: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; lessThan: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; lessThanEqual: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; greaterThan: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; greaterThanEqual: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; contains: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; search: <K extends QueryableKeys<BotLogs>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<BotLogs>>(field: K) => string; isNotNull: <K extends QueryableKeys<BotLogs>>(field: K) => string; startsWith: <K extends QueryableKeys<BotLogs>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<BotLogs>>(field: K, value: string) => string; between: <K extends QueryableKeys<BotLogs>>(field: K, start: ExtractQueryValue<BotLogs[K]>, end: ExtractQueryValue<BotLogs[K]>) => string; select: <K extends keyof BotLogs>(fields: K[]) => string; orderAsc: <K extends keyof BotLogs>(field: K) => string; orderDesc: <K extends keyof BotLogs>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: BotLogs[] }>;
      createMany: (rows: Array<{
        "bot_user_id"?: string;
        "bot_username"?: string;
        "action"?: string;
        "target_type"?: string;
        "target_id"?: string;
        "detail"?: string;
        "weight"?: number;
        "display_name"?: string;
        "llm_model"?: string;
        "abstained"?: boolean;
        "parent_comment_id"?: string;
        "thread_post_id"?: string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: BotLogs[] }>;
      updateMany: (data: Partial<{
        "bot_user_id"?: string;
        "bot_username"?: string;
        "action"?: string;
        "target_type"?: string;
        "target_id"?: string;
        "detail"?: string;
        "weight"?: number;
        "display_name"?: string;
        "llm_model"?: string;
        "abstained"?: boolean;
        "parent_comment_id"?: string;
        "thread_post_id"?: string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; notEqual: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; lessThan: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; lessThanEqual: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; greaterThan: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; greaterThanEqual: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; contains: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; search: <K extends QueryableKeys<BotLogs>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<BotLogs>>(field: K) => string; isNotNull: <K extends QueryableKeys<BotLogs>>(field: K) => string; startsWith: <K extends QueryableKeys<BotLogs>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<BotLogs>>(field: K, value: string) => string; between: <K extends QueryableKeys<BotLogs>>(field: K, start: ExtractQueryValue<BotLogs[K]>, end: ExtractQueryValue<BotLogs[K]>) => string; select: <K extends keyof BotLogs>(fields: K[]) => string; orderAsc: <K extends keyof BotLogs>(field: K) => string; orderDesc: <K extends keyof BotLogs>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: BotLogs[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; notEqual: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; lessThan: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; lessThanEqual: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; greaterThan: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; greaterThanEqual: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; contains: <K extends QueryableKeys<BotLogs>>(field: K, value: ExtractQueryValue<BotLogs[K]>) => string; search: <K extends QueryableKeys<BotLogs>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<BotLogs>>(field: K) => string; isNotNull: <K extends QueryableKeys<BotLogs>>(field: K) => string; startsWith: <K extends QueryableKeys<BotLogs>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<BotLogs>>(field: K, value: string) => string; between: <K extends QueryableKeys<BotLogs>>(field: K, start: ExtractQueryValue<BotLogs[K]>, end: ExtractQueryValue<BotLogs[K]>) => string; select: <K extends keyof BotLogs>(fields: K[]) => string; orderAsc: <K extends keyof BotLogs>(field: K) => string; orderDesc: <K extends keyof BotLogs>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: BotLogs[] }>;
    };
    "bot_settings": {
      create: (data: {
        "paused"?: boolean;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<BotSettings>;
      get: (id: string) => Promise<BotSettings>;
      update: (id: string, data: Partial<{
        "paused"?: boolean;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<BotSettings>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; notEqual: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; lessThan: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; lessThanEqual: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; greaterThan: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; greaterThanEqual: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; contains: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; search: <K extends QueryableKeys<BotSettings>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<BotSettings>>(field: K) => string; isNotNull: <K extends QueryableKeys<BotSettings>>(field: K) => string; startsWith: <K extends QueryableKeys<BotSettings>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<BotSettings>>(field: K, value: string) => string; between: <K extends QueryableKeys<BotSettings>>(field: K, start: ExtractQueryValue<BotSettings[K]>, end: ExtractQueryValue<BotSettings[K]>) => string; select: <K extends keyof BotSettings>(fields: K[]) => string; orderAsc: <K extends keyof BotSettings>(field: K) => string; orderDesc: <K extends keyof BotSettings>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: BotSettings[] }>;
      createMany: (rows: Array<{
        "paused"?: boolean;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: BotSettings[] }>;
      updateMany: (data: Partial<{
        "paused"?: boolean;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; notEqual: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; lessThan: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; lessThanEqual: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; greaterThan: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; greaterThanEqual: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; contains: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; search: <K extends QueryableKeys<BotSettings>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<BotSettings>>(field: K) => string; isNotNull: <K extends QueryableKeys<BotSettings>>(field: K) => string; startsWith: <K extends QueryableKeys<BotSettings>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<BotSettings>>(field: K, value: string) => string; between: <K extends QueryableKeys<BotSettings>>(field: K, start: ExtractQueryValue<BotSettings[K]>, end: ExtractQueryValue<BotSettings[K]>) => string; select: <K extends keyof BotSettings>(fields: K[]) => string; orderAsc: <K extends keyof BotSettings>(field: K) => string; orderDesc: <K extends keyof BotSettings>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: BotSettings[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; notEqual: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; lessThan: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; lessThanEqual: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; greaterThan: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; greaterThanEqual: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; contains: <K extends QueryableKeys<BotSettings>>(field: K, value: ExtractQueryValue<BotSettings[K]>) => string; search: <K extends QueryableKeys<BotSettings>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<BotSettings>>(field: K) => string; isNotNull: <K extends QueryableKeys<BotSettings>>(field: K) => string; startsWith: <K extends QueryableKeys<BotSettings>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<BotSettings>>(field: K, value: string) => string; between: <K extends QueryableKeys<BotSettings>>(field: K, start: ExtractQueryValue<BotSettings[K]>, end: ExtractQueryValue<BotSettings[K]>) => string; select: <K extends keyof BotSettings>(fields: K[]) => string; orderAsc: <K extends keyof BotSettings>(field: K) => string; orderDesc: <K extends keyof BotSettings>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: BotSettings[] }>;
    };
    "bot_schedule": {
      create: (data: {
        "bot_user_id"?: string;
        "bot_username"?: string;
        "action"?: string;
        "payload"?: string;
        "due_at"?: string;
        "status"?: string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<BotSchedule>;
      get: (id: string) => Promise<BotSchedule>;
      update: (id: string, data: Partial<{
        "bot_user_id"?: string;
        "bot_username"?: string;
        "action"?: string;
        "payload"?: string;
        "due_at"?: string;
        "status"?: string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<BotSchedule>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; notEqual: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; lessThan: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; lessThanEqual: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; greaterThan: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; greaterThanEqual: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; contains: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; search: <K extends QueryableKeys<BotSchedule>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<BotSchedule>>(field: K) => string; isNotNull: <K extends QueryableKeys<BotSchedule>>(field: K) => string; startsWith: <K extends QueryableKeys<BotSchedule>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<BotSchedule>>(field: K, value: string) => string; between: <K extends QueryableKeys<BotSchedule>>(field: K, start: ExtractQueryValue<BotSchedule[K]>, end: ExtractQueryValue<BotSchedule[K]>) => string; select: <K extends keyof BotSchedule>(fields: K[]) => string; orderAsc: <K extends keyof BotSchedule>(field: K) => string; orderDesc: <K extends keyof BotSchedule>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: BotSchedule[] }>;
      createMany: (rows: Array<{
        "bot_user_id"?: string;
        "bot_username"?: string;
        "action"?: string;
        "payload"?: string;
        "due_at"?: string;
        "status"?: string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: BotSchedule[] }>;
      updateMany: (data: Partial<{
        "bot_user_id"?: string;
        "bot_username"?: string;
        "action"?: string;
        "payload"?: string;
        "due_at"?: string;
        "status"?: string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; notEqual: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; lessThan: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; lessThanEqual: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; greaterThan: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; greaterThanEqual: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; contains: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; search: <K extends QueryableKeys<BotSchedule>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<BotSchedule>>(field: K) => string; isNotNull: <K extends QueryableKeys<BotSchedule>>(field: K) => string; startsWith: <K extends QueryableKeys<BotSchedule>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<BotSchedule>>(field: K, value: string) => string; between: <K extends QueryableKeys<BotSchedule>>(field: K, start: ExtractQueryValue<BotSchedule[K]>, end: ExtractQueryValue<BotSchedule[K]>) => string; select: <K extends keyof BotSchedule>(fields: K[]) => string; orderAsc: <K extends keyof BotSchedule>(field: K) => string; orderDesc: <K extends keyof BotSchedule>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: BotSchedule[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; notEqual: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; lessThan: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; lessThanEqual: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; greaterThan: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; greaterThanEqual: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; contains: <K extends QueryableKeys<BotSchedule>>(field: K, value: ExtractQueryValue<BotSchedule[K]>) => string; search: <K extends QueryableKeys<BotSchedule>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<BotSchedule>>(field: K) => string; isNotNull: <K extends QueryableKeys<BotSchedule>>(field: K) => string; startsWith: <K extends QueryableKeys<BotSchedule>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<BotSchedule>>(field: K, value: string) => string; between: <K extends QueryableKeys<BotSchedule>>(field: K, start: ExtractQueryValue<BotSchedule[K]>, end: ExtractQueryValue<BotSchedule[K]>) => string; select: <K extends keyof BotSchedule>(fields: K[]) => string; orderAsc: <K extends keyof BotSchedule>(field: K) => string; orderDesc: <K extends keyof BotSchedule>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: BotSchedule[] }>;
    };
    "collab_tasks": {
      create: (data: {
        "post_id"?: string;
        "title"?: string;
        "claimed_by"?: string;
        "claimed_by_username"?: string;
        "status"?: string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<CollabTasks>;
      get: (id: string) => Promise<CollabTasks>;
      update: (id: string, data: Partial<{
        "post_id"?: string;
        "title"?: string;
        "claimed_by"?: string;
        "claimed_by_username"?: string;
        "status"?: string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<CollabTasks>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; notEqual: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; lessThan: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; lessThanEqual: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; greaterThan: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; greaterThanEqual: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; contains: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; search: <K extends QueryableKeys<CollabTasks>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<CollabTasks>>(field: K) => string; isNotNull: <K extends QueryableKeys<CollabTasks>>(field: K) => string; startsWith: <K extends QueryableKeys<CollabTasks>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<CollabTasks>>(field: K, value: string) => string; between: <K extends QueryableKeys<CollabTasks>>(field: K, start: ExtractQueryValue<CollabTasks[K]>, end: ExtractQueryValue<CollabTasks[K]>) => string; select: <K extends keyof CollabTasks>(fields: K[]) => string; orderAsc: <K extends keyof CollabTasks>(field: K) => string; orderDesc: <K extends keyof CollabTasks>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: CollabTasks[] }>;
      createMany: (rows: Array<{
        "post_id"?: string;
        "title"?: string;
        "claimed_by"?: string;
        "claimed_by_username"?: string;
        "status"?: string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: CollabTasks[] }>;
      updateMany: (data: Partial<{
        "post_id"?: string;
        "title"?: string;
        "claimed_by"?: string;
        "claimed_by_username"?: string;
        "status"?: string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; notEqual: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; lessThan: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; lessThanEqual: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; greaterThan: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; greaterThanEqual: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; contains: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; search: <K extends QueryableKeys<CollabTasks>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<CollabTasks>>(field: K) => string; isNotNull: <K extends QueryableKeys<CollabTasks>>(field: K) => string; startsWith: <K extends QueryableKeys<CollabTasks>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<CollabTasks>>(field: K, value: string) => string; between: <K extends QueryableKeys<CollabTasks>>(field: K, start: ExtractQueryValue<CollabTasks[K]>, end: ExtractQueryValue<CollabTasks[K]>) => string; select: <K extends keyof CollabTasks>(fields: K[]) => string; orderAsc: <K extends keyof CollabTasks>(field: K) => string; orderDesc: <K extends keyof CollabTasks>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: CollabTasks[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; notEqual: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; lessThan: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; lessThanEqual: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; greaterThan: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; greaterThanEqual: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; contains: <K extends QueryableKeys<CollabTasks>>(field: K, value: ExtractQueryValue<CollabTasks[K]>) => string; search: <K extends QueryableKeys<CollabTasks>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<CollabTasks>>(field: K) => string; isNotNull: <K extends QueryableKeys<CollabTasks>>(field: K) => string; startsWith: <K extends QueryableKeys<CollabTasks>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<CollabTasks>>(field: K, value: string) => string; between: <K extends QueryableKeys<CollabTasks>>(field: K, start: ExtractQueryValue<CollabTasks[K]>, end: ExtractQueryValue<CollabTasks[K]>) => string; select: <K extends keyof CollabTasks>(fields: K[]) => string; orderAsc: <K extends keyof CollabTasks>(field: K) => string; orderDesc: <K extends keyof CollabTasks>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: CollabTasks[] }>;
    };
    "announcements": {
      create: (data: {
        "title"?: string;
        "body"?: string;
        "is_active"?: boolean;
        "created_by"?: string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Announcements>;
      get: (id: string) => Promise<Announcements>;
      update: (id: string, data: Partial<{
        "title"?: string;
        "body"?: string;
        "is_active"?: boolean;
        "created_by"?: string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Announcements>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; notEqual: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; lessThan: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; lessThanEqual: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; greaterThan: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; contains: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; search: <K extends QueryableKeys<Announcements>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Announcements>>(field: K) => string; isNotNull: <K extends QueryableKeys<Announcements>>(field: K) => string; startsWith: <K extends QueryableKeys<Announcements>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Announcements>>(field: K, value: string) => string; between: <K extends QueryableKeys<Announcements>>(field: K, start: ExtractQueryValue<Announcements[K]>, end: ExtractQueryValue<Announcements[K]>) => string; select: <K extends keyof Announcements>(fields: K[]) => string; orderAsc: <K extends keyof Announcements>(field: K) => string; orderDesc: <K extends keyof Announcements>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: Announcements[] }>;
      createMany: (rows: Array<{
        "title"?: string;
        "body"?: string;
        "is_active"?: boolean;
        "created_by"?: string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: Announcements[] }>;
      updateMany: (data: Partial<{
        "title"?: string;
        "body"?: string;
        "is_active"?: boolean;
        "created_by"?: string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; notEqual: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; lessThan: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; lessThanEqual: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; greaterThan: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; contains: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; search: <K extends QueryableKeys<Announcements>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Announcements>>(field: K) => string; isNotNull: <K extends QueryableKeys<Announcements>>(field: K) => string; startsWith: <K extends QueryableKeys<Announcements>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Announcements>>(field: K, value: string) => string; between: <K extends QueryableKeys<Announcements>>(field: K, start: ExtractQueryValue<Announcements[K]>, end: ExtractQueryValue<Announcements[K]>) => string; select: <K extends keyof Announcements>(fields: K[]) => string; orderAsc: <K extends keyof Announcements>(field: K) => string; orderDesc: <K extends keyof Announcements>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Announcements[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; notEqual: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; lessThan: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; lessThanEqual: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; greaterThan: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; contains: <K extends QueryableKeys<Announcements>>(field: K, value: ExtractQueryValue<Announcements[K]>) => string; search: <K extends QueryableKeys<Announcements>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Announcements>>(field: K) => string; isNotNull: <K extends QueryableKeys<Announcements>>(field: K) => string; startsWith: <K extends QueryableKeys<Announcements>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Announcements>>(field: K, value: string) => string; between: <K extends QueryableKeys<Announcements>>(field: K, start: ExtractQueryValue<Announcements[K]>, end: ExtractQueryValue<Announcements[K]>) => string; select: <K extends keyof Announcements>(fields: K[]) => string; orderAsc: <K extends keyof Announcements>(field: K) => string; orderDesc: <K extends keyof Announcements>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Announcements[] }>;
    };
    "sealed_post_authors": {
      create: (data: {
        "post_id": string;
        "author_id": string;
        "alias_name": string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<SealedPostAuthors>;
      get: (id: string) => Promise<SealedPostAuthors>;
      update: (id: string, data: Partial<{
        "post_id": string;
        "author_id": string;
        "alias_name": string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<SealedPostAuthors>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; notEqual: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; lessThan: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; lessThanEqual: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; greaterThan: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; greaterThanEqual: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; contains: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; search: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<SealedPostAuthors>>(field: K) => string; isNotNull: <K extends QueryableKeys<SealedPostAuthors>>(field: K) => string; startsWith: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: string) => string; between: <K extends QueryableKeys<SealedPostAuthors>>(field: K, start: ExtractQueryValue<SealedPostAuthors[K]>, end: ExtractQueryValue<SealedPostAuthors[K]>) => string; select: <K extends keyof SealedPostAuthors>(fields: K[]) => string; orderAsc: <K extends keyof SealedPostAuthors>(field: K) => string; orderDesc: <K extends keyof SealedPostAuthors>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: SealedPostAuthors[] }>;
      createMany: (rows: Array<{
        "post_id": string;
        "author_id": string;
        "alias_name": string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: SealedPostAuthors[] }>;
      updateMany: (data: Partial<{
        "post_id": string;
        "author_id": string;
        "alias_name": string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; notEqual: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; lessThan: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; lessThanEqual: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; greaterThan: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; greaterThanEqual: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; contains: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; search: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<SealedPostAuthors>>(field: K) => string; isNotNull: <K extends QueryableKeys<SealedPostAuthors>>(field: K) => string; startsWith: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: string) => string; between: <K extends QueryableKeys<SealedPostAuthors>>(field: K, start: ExtractQueryValue<SealedPostAuthors[K]>, end: ExtractQueryValue<SealedPostAuthors[K]>) => string; select: <K extends keyof SealedPostAuthors>(fields: K[]) => string; orderAsc: <K extends keyof SealedPostAuthors>(field: K) => string; orderDesc: <K extends keyof SealedPostAuthors>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: SealedPostAuthors[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; notEqual: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; lessThan: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; lessThanEqual: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; greaterThan: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; greaterThanEqual: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; contains: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: ExtractQueryValue<SealedPostAuthors[K]>) => string; search: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<SealedPostAuthors>>(field: K) => string; isNotNull: <K extends QueryableKeys<SealedPostAuthors>>(field: K) => string; startsWith: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<SealedPostAuthors>>(field: K, value: string) => string; between: <K extends QueryableKeys<SealedPostAuthors>>(field: K, start: ExtractQueryValue<SealedPostAuthors[K]>, end: ExtractQueryValue<SealedPostAuthors[K]>) => string; select: <K extends keyof SealedPostAuthors>(fields: K[]) => string; orderAsc: <K extends keyof SealedPostAuthors>(field: K) => string; orderDesc: <K extends keyof SealedPostAuthors>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: SealedPostAuthors[] }>;
    };
    "sealed_comment_authors": {
      create: (data: {
        "comment_id": string;
        "author_id": string;
        "alias_name": string;
        "thread_post_id": string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<SealedCommentAuthors>;
      get: (id: string) => Promise<SealedCommentAuthors>;
      update: (id: string, data: Partial<{
        "comment_id": string;
        "author_id": string;
        "alias_name": string;
        "thread_post_id": string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<SealedCommentAuthors>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; notEqual: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; lessThan: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; lessThanEqual: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; greaterThan: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; greaterThanEqual: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; contains: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; search: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<SealedCommentAuthors>>(field: K) => string; isNotNull: <K extends QueryableKeys<SealedCommentAuthors>>(field: K) => string; startsWith: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: string) => string; between: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, start: ExtractQueryValue<SealedCommentAuthors[K]>, end: ExtractQueryValue<SealedCommentAuthors[K]>) => string; select: <K extends keyof SealedCommentAuthors>(fields: K[]) => string; orderAsc: <K extends keyof SealedCommentAuthors>(field: K) => string; orderDesc: <K extends keyof SealedCommentAuthors>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: SealedCommentAuthors[] }>;
      createMany: (rows: Array<{
        "comment_id": string;
        "author_id": string;
        "alias_name": string;
        "thread_post_id": string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: SealedCommentAuthors[] }>;
      updateMany: (data: Partial<{
        "comment_id": string;
        "author_id": string;
        "alias_name": string;
        "thread_post_id": string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; notEqual: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; lessThan: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; lessThanEqual: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; greaterThan: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; greaterThanEqual: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; contains: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; search: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<SealedCommentAuthors>>(field: K) => string; isNotNull: <K extends QueryableKeys<SealedCommentAuthors>>(field: K) => string; startsWith: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: string) => string; between: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, start: ExtractQueryValue<SealedCommentAuthors[K]>, end: ExtractQueryValue<SealedCommentAuthors[K]>) => string; select: <K extends keyof SealedCommentAuthors>(fields: K[]) => string; orderAsc: <K extends keyof SealedCommentAuthors>(field: K) => string; orderDesc: <K extends keyof SealedCommentAuthors>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: SealedCommentAuthors[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; notEqual: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; lessThan: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; lessThanEqual: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; greaterThan: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; greaterThanEqual: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; contains: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: ExtractQueryValue<SealedCommentAuthors[K]>) => string; search: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<SealedCommentAuthors>>(field: K) => string; isNotNull: <K extends QueryableKeys<SealedCommentAuthors>>(field: K) => string; startsWith: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, value: string) => string; between: <K extends QueryableKeys<SealedCommentAuthors>>(field: K, start: ExtractQueryValue<SealedCommentAuthors[K]>, end: ExtractQueryValue<SealedCommentAuthors[K]>) => string; select: <K extends keyof SealedCommentAuthors>(fields: K[]) => string; orderAsc: <K extends keyof SealedCommentAuthors>(field: K) => string; orderDesc: <K extends keyof SealedCommentAuthors>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: SealedCommentAuthors[] }>;
    };
    "sealed_thread_aliases": {
      create: (data: {
        "thread_post_id": string;
        "user_id": string;
        "alias_name": string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<SealedThreadAliases>;
      get: (id: string) => Promise<SealedThreadAliases>;
      update: (id: string, data: Partial<{
        "thread_post_id": string;
        "user_id": string;
        "alias_name": string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<SealedThreadAliases>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; notEqual: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; lessThan: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; lessThanEqual: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; greaterThan: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; greaterThanEqual: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; contains: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; search: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<SealedThreadAliases>>(field: K) => string; isNotNull: <K extends QueryableKeys<SealedThreadAliases>>(field: K) => string; startsWith: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: string) => string; between: <K extends QueryableKeys<SealedThreadAliases>>(field: K, start: ExtractQueryValue<SealedThreadAliases[K]>, end: ExtractQueryValue<SealedThreadAliases[K]>) => string; select: <K extends keyof SealedThreadAliases>(fields: K[]) => string; orderAsc: <K extends keyof SealedThreadAliases>(field: K) => string; orderDesc: <K extends keyof SealedThreadAliases>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: SealedThreadAliases[] }>;
      createMany: (rows: Array<{
        "thread_post_id": string;
        "user_id": string;
        "alias_name": string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: SealedThreadAliases[] }>;
      updateMany: (data: Partial<{
        "thread_post_id": string;
        "user_id": string;
        "alias_name": string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; notEqual: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; lessThan: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; lessThanEqual: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; greaterThan: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; greaterThanEqual: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; contains: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; search: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<SealedThreadAliases>>(field: K) => string; isNotNull: <K extends QueryableKeys<SealedThreadAliases>>(field: K) => string; startsWith: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: string) => string; between: <K extends QueryableKeys<SealedThreadAliases>>(field: K, start: ExtractQueryValue<SealedThreadAliases[K]>, end: ExtractQueryValue<SealedThreadAliases[K]>) => string; select: <K extends keyof SealedThreadAliases>(fields: K[]) => string; orderAsc: <K extends keyof SealedThreadAliases>(field: K) => string; orderDesc: <K extends keyof SealedThreadAliases>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: SealedThreadAliases[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; notEqual: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; lessThan: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; lessThanEqual: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; greaterThan: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; greaterThanEqual: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; contains: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: ExtractQueryValue<SealedThreadAliases[K]>) => string; search: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<SealedThreadAliases>>(field: K) => string; isNotNull: <K extends QueryableKeys<SealedThreadAliases>>(field: K) => string; startsWith: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<SealedThreadAliases>>(field: K, value: string) => string; between: <K extends QueryableKeys<SealedThreadAliases>>(field: K, start: ExtractQueryValue<SealedThreadAliases[K]>, end: ExtractQueryValue<SealedThreadAliases[K]>) => string; select: <K extends keyof SealedThreadAliases>(fields: K[]) => string; orderAsc: <K extends keyof SealedThreadAliases>(field: K) => string; orderDesc: <K extends keyof SealedThreadAliases>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: SealedThreadAliases[] }>;
    };
    "alias_names": {
      create: (data: {
        "name": string;
        "is_active"?: boolean;
        "created_by"?: string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<AliasNames>;
      get: (id: string) => Promise<AliasNames>;
      update: (id: string, data: Partial<{
        "name": string;
        "is_active"?: boolean;
        "created_by"?: string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<AliasNames>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; notEqual: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; lessThan: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; lessThanEqual: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; greaterThan: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; greaterThanEqual: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; contains: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; search: <K extends QueryableKeys<AliasNames>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<AliasNames>>(field: K) => string; isNotNull: <K extends QueryableKeys<AliasNames>>(field: K) => string; startsWith: <K extends QueryableKeys<AliasNames>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<AliasNames>>(field: K, value: string) => string; between: <K extends QueryableKeys<AliasNames>>(field: K, start: ExtractQueryValue<AliasNames[K]>, end: ExtractQueryValue<AliasNames[K]>) => string; select: <K extends keyof AliasNames>(fields: K[]) => string; orderAsc: <K extends keyof AliasNames>(field: K) => string; orderDesc: <K extends keyof AliasNames>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: AliasNames[] }>;
      createMany: (rows: Array<{
        "name": string;
        "is_active"?: boolean;
        "created_by"?: string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: AliasNames[] }>;
      updateMany: (data: Partial<{
        "name": string;
        "is_active"?: boolean;
        "created_by"?: string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; notEqual: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; lessThan: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; lessThanEqual: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; greaterThan: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; greaterThanEqual: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; contains: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; search: <K extends QueryableKeys<AliasNames>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<AliasNames>>(field: K) => string; isNotNull: <K extends QueryableKeys<AliasNames>>(field: K) => string; startsWith: <K extends QueryableKeys<AliasNames>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<AliasNames>>(field: K, value: string) => string; between: <K extends QueryableKeys<AliasNames>>(field: K, start: ExtractQueryValue<AliasNames[K]>, end: ExtractQueryValue<AliasNames[K]>) => string; select: <K extends keyof AliasNames>(fields: K[]) => string; orderAsc: <K extends keyof AliasNames>(field: K) => string; orderDesc: <K extends keyof AliasNames>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: AliasNames[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; notEqual: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; lessThan: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; lessThanEqual: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; greaterThan: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; greaterThanEqual: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; contains: <K extends QueryableKeys<AliasNames>>(field: K, value: ExtractQueryValue<AliasNames[K]>) => string; search: <K extends QueryableKeys<AliasNames>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<AliasNames>>(field: K) => string; isNotNull: <K extends QueryableKeys<AliasNames>>(field: K) => string; startsWith: <K extends QueryableKeys<AliasNames>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<AliasNames>>(field: K, value: string) => string; between: <K extends QueryableKeys<AliasNames>>(field: K, start: ExtractQueryValue<AliasNames[K]>, end: ExtractQueryValue<AliasNames[K]>) => string; select: <K extends keyof AliasNames>(fields: K[]) => string; orderAsc: <K extends keyof AliasNames>(field: K) => string; orderDesc: <K extends keyof AliasNames>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: AliasNames[] }>;
    };
    "user_risk": {
      create: (data: {
        "user_id": string;
        "strikes"?: number;
        "banned_until"?: string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<UserRisk>;
      get: (id: string) => Promise<UserRisk>;
      update: (id: string, data: Partial<{
        "user_id": string;
        "strikes"?: number;
        "banned_until"?: string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<UserRisk>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; notEqual: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; lessThan: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; lessThanEqual: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; greaterThan: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; greaterThanEqual: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; contains: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; search: <K extends QueryableKeys<UserRisk>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<UserRisk>>(field: K) => string; isNotNull: <K extends QueryableKeys<UserRisk>>(field: K) => string; startsWith: <K extends QueryableKeys<UserRisk>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<UserRisk>>(field: K, value: string) => string; between: <K extends QueryableKeys<UserRisk>>(field: K, start: ExtractQueryValue<UserRisk[K]>, end: ExtractQueryValue<UserRisk[K]>) => string; select: <K extends keyof UserRisk>(fields: K[]) => string; orderAsc: <K extends keyof UserRisk>(field: K) => string; orderDesc: <K extends keyof UserRisk>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: UserRisk[] }>;
      createMany: (rows: Array<{
        "user_id": string;
        "strikes"?: number;
        "banned_until"?: string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: UserRisk[] }>;
      updateMany: (data: Partial<{
        "user_id": string;
        "strikes"?: number;
        "banned_until"?: string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; notEqual: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; lessThan: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; lessThanEqual: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; greaterThan: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; greaterThanEqual: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; contains: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; search: <K extends QueryableKeys<UserRisk>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<UserRisk>>(field: K) => string; isNotNull: <K extends QueryableKeys<UserRisk>>(field: K) => string; startsWith: <K extends QueryableKeys<UserRisk>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<UserRisk>>(field: K, value: string) => string; between: <K extends QueryableKeys<UserRisk>>(field: K, start: ExtractQueryValue<UserRisk[K]>, end: ExtractQueryValue<UserRisk[K]>) => string; select: <K extends keyof UserRisk>(fields: K[]) => string; orderAsc: <K extends keyof UserRisk>(field: K) => string; orderDesc: <K extends keyof UserRisk>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: UserRisk[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; notEqual: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; lessThan: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; lessThanEqual: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; greaterThan: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; greaterThanEqual: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; contains: <K extends QueryableKeys<UserRisk>>(field: K, value: ExtractQueryValue<UserRisk[K]>) => string; search: <K extends QueryableKeys<UserRisk>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<UserRisk>>(field: K) => string; isNotNull: <K extends QueryableKeys<UserRisk>>(field: K) => string; startsWith: <K extends QueryableKeys<UserRisk>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<UserRisk>>(field: K, value: string) => string; between: <K extends QueryableKeys<UserRisk>>(field: K, start: ExtractQueryValue<UserRisk[K]>, end: ExtractQueryValue<UserRisk[K]>) => string; select: <K extends keyof UserRisk>(fields: K[]) => string; orderAsc: <K extends keyof UserRisk>(field: K) => string; orderDesc: <K extends keyof UserRisk>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: UserRisk[] }>;
    };
    "unseal_audit_log": {
      create: (data: {
        "admin_id": string;
        "target_type": string;
        "target_id": string;
        "reason": string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<UnsealAuditLog>;
      get: (id: string) => Promise<UnsealAuditLog>;
      update: (id: string, data: Partial<{
        "admin_id": string;
        "target_type": string;
        "target_id": string;
        "reason": string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<UnsealAuditLog>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; notEqual: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; lessThan: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; lessThanEqual: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; greaterThan: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; greaterThanEqual: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; contains: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; search: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<UnsealAuditLog>>(field: K) => string; isNotNull: <K extends QueryableKeys<UnsealAuditLog>>(field: K) => string; startsWith: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: string) => string; between: <K extends QueryableKeys<UnsealAuditLog>>(field: K, start: ExtractQueryValue<UnsealAuditLog[K]>, end: ExtractQueryValue<UnsealAuditLog[K]>) => string; select: <K extends keyof UnsealAuditLog>(fields: K[]) => string; orderAsc: <K extends keyof UnsealAuditLog>(field: K) => string; orderDesc: <K extends keyof UnsealAuditLog>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: UnsealAuditLog[] }>;
      createMany: (rows: Array<{
        "admin_id": string;
        "target_type": string;
        "target_id": string;
        "reason": string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: UnsealAuditLog[] }>;
      updateMany: (data: Partial<{
        "admin_id": string;
        "target_type": string;
        "target_id": string;
        "reason": string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; notEqual: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; lessThan: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; lessThanEqual: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; greaterThan: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; greaterThanEqual: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; contains: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; search: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<UnsealAuditLog>>(field: K) => string; isNotNull: <K extends QueryableKeys<UnsealAuditLog>>(field: K) => string; startsWith: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: string) => string; between: <K extends QueryableKeys<UnsealAuditLog>>(field: K, start: ExtractQueryValue<UnsealAuditLog[K]>, end: ExtractQueryValue<UnsealAuditLog[K]>) => string; select: <K extends keyof UnsealAuditLog>(fields: K[]) => string; orderAsc: <K extends keyof UnsealAuditLog>(field: K) => string; orderDesc: <K extends keyof UnsealAuditLog>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: UnsealAuditLog[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; notEqual: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; lessThan: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; lessThanEqual: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; greaterThan: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; greaterThanEqual: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; contains: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: ExtractQueryValue<UnsealAuditLog[K]>) => string; search: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<UnsealAuditLog>>(field: K) => string; isNotNull: <K extends QueryableKeys<UnsealAuditLog>>(field: K) => string; startsWith: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<UnsealAuditLog>>(field: K, value: string) => string; between: <K extends QueryableKeys<UnsealAuditLog>>(field: K, start: ExtractQueryValue<UnsealAuditLog[K]>, end: ExtractQueryValue<UnsealAuditLog[K]>) => string; select: <K extends keyof UnsealAuditLog>(fields: K[]) => string; orderAsc: <K extends keyof UnsealAuditLog>(field: K) => string; orderDesc: <K extends keyof UnsealAuditLog>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: UnsealAuditLog[] }>;
    };
    "app_config": {
      create: (data: {
        "key": string;
        "value_json": string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<AppConfig>;
      get: (id: string) => Promise<AppConfig>;
      update: (id: string, data: Partial<{
        "key": string;
        "value_json": string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<AppConfig>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; notEqual: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; lessThan: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; lessThanEqual: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; greaterThan: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; greaterThanEqual: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; contains: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; search: <K extends QueryableKeys<AppConfig>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<AppConfig>>(field: K) => string; isNotNull: <K extends QueryableKeys<AppConfig>>(field: K) => string; startsWith: <K extends QueryableKeys<AppConfig>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<AppConfig>>(field: K, value: string) => string; between: <K extends QueryableKeys<AppConfig>>(field: K, start: ExtractQueryValue<AppConfig[K]>, end: ExtractQueryValue<AppConfig[K]>) => string; select: <K extends keyof AppConfig>(fields: K[]) => string; orderAsc: <K extends keyof AppConfig>(field: K) => string; orderDesc: <K extends keyof AppConfig>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: AppConfig[] }>;
      createMany: (rows: Array<{
        "key": string;
        "value_json": string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: AppConfig[] }>;
      updateMany: (data: Partial<{
        "key": string;
        "value_json": string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; notEqual: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; lessThan: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; lessThanEqual: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; greaterThan: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; greaterThanEqual: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; contains: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; search: <K extends QueryableKeys<AppConfig>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<AppConfig>>(field: K) => string; isNotNull: <K extends QueryableKeys<AppConfig>>(field: K) => string; startsWith: <K extends QueryableKeys<AppConfig>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<AppConfig>>(field: K, value: string) => string; between: <K extends QueryableKeys<AppConfig>>(field: K, start: ExtractQueryValue<AppConfig[K]>, end: ExtractQueryValue<AppConfig[K]>) => string; select: <K extends keyof AppConfig>(fields: K[]) => string; orderAsc: <K extends keyof AppConfig>(field: K) => string; orderDesc: <K extends keyof AppConfig>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: AppConfig[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; notEqual: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; lessThan: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; lessThanEqual: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; greaterThan: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; greaterThanEqual: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; contains: <K extends QueryableKeys<AppConfig>>(field: K, value: ExtractQueryValue<AppConfig[K]>) => string; search: <K extends QueryableKeys<AppConfig>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<AppConfig>>(field: K) => string; isNotNull: <K extends QueryableKeys<AppConfig>>(field: K) => string; startsWith: <K extends QueryableKeys<AppConfig>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<AppConfig>>(field: K, value: string) => string; between: <K extends QueryableKeys<AppConfig>>(field: K, start: ExtractQueryValue<AppConfig[K]>, end: ExtractQueryValue<AppConfig[K]>) => string; select: <K extends keyof AppConfig>(fields: K[]) => string; orderAsc: <K extends keyof AppConfig>(field: K) => string; orderDesc: <K extends keyof AppConfig>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: AppConfig[] }>;
    };
    "impersonation_logs": {
      create: (data: {
        "impersonated_by": string;
        "actor_id": string;
        "action": string;
        "target_id": string;
        "detail"?: string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<ImpersonationLogs>;
      get: (id: string) => Promise<ImpersonationLogs>;
      update: (id: string, data: Partial<{
        "impersonated_by": string;
        "actor_id": string;
        "action": string;
        "target_id": string;
        "detail"?: string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<ImpersonationLogs>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; notEqual: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; lessThan: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; lessThanEqual: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; greaterThan: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; greaterThanEqual: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; contains: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; search: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<ImpersonationLogs>>(field: K) => string; isNotNull: <K extends QueryableKeys<ImpersonationLogs>>(field: K) => string; startsWith: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: string) => string; between: <K extends QueryableKeys<ImpersonationLogs>>(field: K, start: ExtractQueryValue<ImpersonationLogs[K]>, end: ExtractQueryValue<ImpersonationLogs[K]>) => string; select: <K extends keyof ImpersonationLogs>(fields: K[]) => string; orderAsc: <K extends keyof ImpersonationLogs>(field: K) => string; orderDesc: <K extends keyof ImpersonationLogs>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: ImpersonationLogs[] }>;
      createMany: (rows: Array<{
        "impersonated_by": string;
        "actor_id": string;
        "action": string;
        "target_id": string;
        "detail"?: string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: ImpersonationLogs[] }>;
      updateMany: (data: Partial<{
        "impersonated_by": string;
        "actor_id": string;
        "action": string;
        "target_id": string;
        "detail"?: string;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; notEqual: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; lessThan: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; lessThanEqual: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; greaterThan: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; greaterThanEqual: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; contains: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; search: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<ImpersonationLogs>>(field: K) => string; isNotNull: <K extends QueryableKeys<ImpersonationLogs>>(field: K) => string; startsWith: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: string) => string; between: <K extends QueryableKeys<ImpersonationLogs>>(field: K, start: ExtractQueryValue<ImpersonationLogs[K]>, end: ExtractQueryValue<ImpersonationLogs[K]>) => string; select: <K extends keyof ImpersonationLogs>(fields: K[]) => string; orderAsc: <K extends keyof ImpersonationLogs>(field: K) => string; orderDesc: <K extends keyof ImpersonationLogs>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: ImpersonationLogs[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; notEqual: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; lessThan: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; lessThanEqual: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; greaterThan: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; greaterThanEqual: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; contains: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: ExtractQueryValue<ImpersonationLogs[K]>) => string; search: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<ImpersonationLogs>>(field: K) => string; isNotNull: <K extends QueryableKeys<ImpersonationLogs>>(field: K) => string; startsWith: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<ImpersonationLogs>>(field: K, value: string) => string; between: <K extends QueryableKeys<ImpersonationLogs>>(field: K, start: ExtractQueryValue<ImpersonationLogs[K]>, end: ExtractQueryValue<ImpersonationLogs[K]>) => string; select: <K extends keyof ImpersonationLogs>(fields: K[]) => string; orderAsc: <K extends keyof ImpersonationLogs>(field: K) => string; orderDesc: <K extends keyof ImpersonationLogs>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: ImpersonationLogs[] }>;
    }
  }
};

export type DatabaseHandle<D extends DatabaseId> = {
  use: <T extends keyof DatabaseTableMap[D] & string>(tableId: T) => DatabaseTableMap[D][T];
  create: (tableId: string, name: string, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; rowSecurity?: boolean; enabled?: boolean; columns?: object[]; indexes?: object[] }) => Promise<Models.Table>;
  update: <T extends keyof DatabaseTableMap[D] & string>(tableId: T, options?: { name?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; rowSecurity?: boolean; enabled?: boolean }) => Promise<Models.Table>;
  delete: <T extends keyof DatabaseTableMap[D] & string>(tableId: T) => Promise<void>;
};

export type DatabaseTables = {
  use: <D extends DatabaseId>(databaseId: D) => DatabaseHandle<D>;
  create: (databaseId: string, name: string, options?: { enabled?: boolean }) => Promise<Models.Database>;
  update: <D extends DatabaseId>(databaseId: D, options?: { name?: string; enabled?: boolean }) => Promise<Models.Database>;
  delete: <D extends DatabaseId>(databaseId: D) => Promise<void>;
};
