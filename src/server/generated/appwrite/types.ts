import { type Models } from 'node-appwrite';

export enum UsersRole {
    USER = "user",
    ADMIN = "admin"
}

export enum PostsType {
    PROJECT = "project",
    DISCUSSION = "discussion"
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
    SECRET = "secret"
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
}

export type CommunitiesCreate = {
    "name": string;
    "slug": string;
    "description"?: string;
    "member_count"?: number;
}

export type Communities = Models.Row & {
    "name": string;
    "slug": string;
    "description"?: string;
    "member_count"?: number;
}

export type CommunityMembersCreate = {
    "user_id": string;
    "community_id": string;
}

export type CommunityMembers = Models.Row & {
    "user_id": string;
    "community_id": string;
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
    "author_id": string;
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
}

export type Posts = Models.Row & {
    "author_id": string;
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
}

export type SecretsCreate = {
    "author_id": string;
    "body": string;
    "upvotes"?: number;
    "comment_count"?: number;
    "is_removed"?: boolean;
}

export type Secrets = Models.Row & {
    "author_id": string;
    "body": string;
    "upvotes"?: number;
    "comment_count"?: number;
    "is_removed"?: boolean;
}

export type CommentsCreate = {
    "target_id": string;
    "target_type": CommentsTargetType;
    "author_id"?: string;
    "body": string;
    "is_anonymous"?: boolean;
    "parent_id"?: string;
    "is_removed"?: boolean;
}

export type Comments = Models.Row & {
    "target_id": string;
    "target_type": CommentsTargetType;
    "author_id"?: string;
    "body": string;
    "is_anonymous"?: boolean;
    "parent_id"?: string;
    "is_removed"?: boolean;
}

export type VotesCreate = {
    "voter_id": string;
    "target_id": string;
    "target_type": VotesTargetType;
    "value"?: number | null;
}

export type Votes = Models.Row & {
    "voter_id": string;
    "target_id": string;
    "target_type": VotesTargetType;
    "value"?: number | null;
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

// Patched locally: the generated conditional mapped type fails TS2536 with current TS.
// Reapply this simplification after every `appwrite generate`.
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
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; notEqual: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; lessThan: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; lessThanEqual: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; greaterThan: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; contains: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; search: <K extends QueryableKeys<Users>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Users>>(field: K) => string; isNotNull: <K extends QueryableKeys<Users>>(field: K) => string; startsWith: <K extends QueryableKeys<Users>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Users>>(field: K, value: string) => string; between: <K extends QueryableKeys<Users>>(field: K, start: ExtractQueryValue<Users[K]>, end: ExtractQueryValue<Users[K]>) => string; select: <K extends keyof Users>(fields: K[]) => string; orderAsc: <K extends keyof Users>(field: K) => string; orderDesc: <K extends keyof Users>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Users[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; notEqual: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; lessThan: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; lessThanEqual: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; greaterThan: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; contains: <K extends QueryableKeys<Users>>(field: K, value: ExtractQueryValue<Users[K]>) => string; search: <K extends QueryableKeys<Users>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Users>>(field: K) => string; isNotNull: <K extends QueryableKeys<Users>>(field: K) => string; startsWith: <K extends QueryableKeys<Users>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Users>>(field: K, value: string) => string; between: <K extends QueryableKeys<Users>>(field: K, start: ExtractQueryValue<Users[K]>, end: ExtractQueryValue<Users[K]>) => string; select: <K extends keyof Users>(fields: K[]) => string; orderAsc: <K extends keyof Users>(field: K) => string; orderDesc: <K extends keyof Users>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Users[] }>;
    };
    "communities": {
      create: (data: {
        "name": string;
        "slug": string;
        "description"?: string;
        "member_count"?: number;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Communities>;
      get: (id: string) => Promise<Communities>;
      update: (id: string, data: Partial<{
        "name": string;
        "slug": string;
        "description"?: string;
        "member_count"?: number;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Communities>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; notEqual: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; lessThan: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; lessThanEqual: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; greaterThan: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; contains: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; search: <K extends QueryableKeys<Communities>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Communities>>(field: K) => string; isNotNull: <K extends QueryableKeys<Communities>>(field: K) => string; startsWith: <K extends QueryableKeys<Communities>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Communities>>(field: K, value: string) => string; between: <K extends QueryableKeys<Communities>>(field: K, start: ExtractQueryValue<Communities[K]>, end: ExtractQueryValue<Communities[K]>) => string; select: <K extends keyof Communities>(fields: K[]) => string; orderAsc: <K extends keyof Communities>(field: K) => string; orderDesc: <K extends keyof Communities>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: Communities[] }>;
      createMany: (rows: Array<{
        "name": string;
        "slug": string;
        "description"?: string;
        "member_count"?: number;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: Communities[] }>;
      updateMany: (data: Partial<{
        "name": string;
        "slug": string;
        "description"?: string;
        "member_count"?: number;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; notEqual: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; lessThan: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; lessThanEqual: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; greaterThan: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; contains: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; search: <K extends QueryableKeys<Communities>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Communities>>(field: K) => string; isNotNull: <K extends QueryableKeys<Communities>>(field: K) => string; startsWith: <K extends QueryableKeys<Communities>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Communities>>(field: K, value: string) => string; between: <K extends QueryableKeys<Communities>>(field: K, start: ExtractQueryValue<Communities[K]>, end: ExtractQueryValue<Communities[K]>) => string; select: <K extends keyof Communities>(fields: K[]) => string; orderAsc: <K extends keyof Communities>(field: K) => string; orderDesc: <K extends keyof Communities>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Communities[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; notEqual: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; lessThan: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; lessThanEqual: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; greaterThan: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; contains: <K extends QueryableKeys<Communities>>(field: K, value: ExtractQueryValue<Communities[K]>) => string; search: <K extends QueryableKeys<Communities>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Communities>>(field: K) => string; isNotNull: <K extends QueryableKeys<Communities>>(field: K) => string; startsWith: <K extends QueryableKeys<Communities>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Communities>>(field: K, value: string) => string; between: <K extends QueryableKeys<Communities>>(field: K, start: ExtractQueryValue<Communities[K]>, end: ExtractQueryValue<Communities[K]>) => string; select: <K extends keyof Communities>(fields: K[]) => string; orderAsc: <K extends keyof Communities>(field: K) => string; orderDesc: <K extends keyof Communities>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Communities[] }>;
    };
    "community_members": {
      create: (data: {
        "user_id": string;
        "community_id": string;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<CommunityMembers>;
      get: (id: string) => Promise<CommunityMembers>;
      update: (id: string, data: Partial<{
        "user_id": string;
        "community_id": string;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<CommunityMembers>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; notEqual: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; lessThan: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; lessThanEqual: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; greaterThan: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; greaterThanEqual: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; contains: <K extends QueryableKeys<CommunityMembers>>(field: K, value: ExtractQueryValue<CommunityMembers[K]>) => string; search: <K extends QueryableKeys<CommunityMembers>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<CommunityMembers>>(field: K) => string; isNotNull: <K extends QueryableKeys<CommunityMembers>>(field: K) => string; startsWith: <K extends QueryableKeys<CommunityMembers>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<CommunityMembers>>(field: K, value: string) => string; between: <K extends QueryableKeys<CommunityMembers>>(field: K, start: ExtractQueryValue<CommunityMembers[K]>, end: ExtractQueryValue<CommunityMembers[K]>) => string; select: <K extends keyof CommunityMembers>(fields: K[]) => string; orderAsc: <K extends keyof CommunityMembers>(field: K) => string; orderDesc: <K extends keyof CommunityMembers>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: CommunityMembers[] }>;
      createMany: (rows: Array<{
        "user_id": string;
        "community_id": string;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: CommunityMembers[] }>;
      updateMany: (data: Partial<{
        "user_id": string;
        "community_id": string;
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
        "author_id": string;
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
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Posts>;
      get: (id: string) => Promise<Posts>;
      update: (id: string, data: Partial<{
        "author_id": string;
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
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Posts>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; notEqual: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; lessThan: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; lessThanEqual: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; greaterThan: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; contains: <K extends QueryableKeys<Posts>>(field: K, value: ExtractQueryValue<Posts[K]>) => string; search: <K extends QueryableKeys<Posts>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Posts>>(field: K) => string; isNotNull: <K extends QueryableKeys<Posts>>(field: K) => string; startsWith: <K extends QueryableKeys<Posts>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Posts>>(field: K, value: string) => string; between: <K extends QueryableKeys<Posts>>(field: K, start: ExtractQueryValue<Posts[K]>, end: ExtractQueryValue<Posts[K]>) => string; select: <K extends keyof Posts>(fields: K[]) => string; orderAsc: <K extends keyof Posts>(field: K) => string; orderDesc: <K extends keyof Posts>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: Posts[] }>;
      createMany: (rows: Array<{
        "author_id": string;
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
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: Posts[] }>;
      updateMany: (data: Partial<{
        "author_id": string;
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
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Secrets>;
      get: (id: string) => Promise<Secrets>;
      update: (id: string, data: Partial<{
        "author_id": string;
        "body": string;
        "upvotes"?: number;
        "comment_count"?: number;
        "is_removed"?: boolean;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Secrets>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; notEqual: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; lessThan: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; lessThanEqual: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; greaterThan: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; contains: <K extends QueryableKeys<Secrets>>(field: K, value: ExtractQueryValue<Secrets[K]>) => string; search: <K extends QueryableKeys<Secrets>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Secrets>>(field: K) => string; isNotNull: <K extends QueryableKeys<Secrets>>(field: K) => string; startsWith: <K extends QueryableKeys<Secrets>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Secrets>>(field: K, value: string) => string; between: <K extends QueryableKeys<Secrets>>(field: K, start: ExtractQueryValue<Secrets[K]>, end: ExtractQueryValue<Secrets[K]>) => string; select: <K extends keyof Secrets>(fields: K[]) => string; orderAsc: <K extends keyof Secrets>(field: K) => string; orderDesc: <K extends keyof Secrets>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: Secrets[] }>;
      createMany: (rows: Array<{
        "author_id": string;
        "body": string;
        "upvotes"?: number;
        "comment_count"?: number;
        "is_removed"?: boolean;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: Secrets[] }>;
      updateMany: (data: Partial<{
        "author_id": string;
        "body": string;
        "upvotes"?: number;
        "comment_count"?: number;
        "is_removed"?: boolean;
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
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: Comments[] }>;
      updateMany: (data: Partial<{
        "target_id": string;
        "target_type": CommentsTargetType;
        "author_id"?: string;
        "body": string;
        "is_anonymous"?: boolean;
        "parent_id"?: string;
        "is_removed"?: boolean;
      }>, options?: { queries?: (q: { equal: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; notEqual: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; lessThan: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; lessThanEqual: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; greaterThan: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; contains: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; search: <K extends QueryableKeys<Comments>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Comments>>(field: K) => string; isNotNull: <K extends QueryableKeys<Comments>>(field: K) => string; startsWith: <K extends QueryableKeys<Comments>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Comments>>(field: K, value: string) => string; between: <K extends QueryableKeys<Comments>>(field: K, start: ExtractQueryValue<Comments[K]>, end: ExtractQueryValue<Comments[K]>) => string; select: <K extends keyof Comments>(fields: K[]) => string; orderAsc: <K extends keyof Comments>(field: K) => string; orderDesc: <K extends keyof Comments>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Comments[] }>;
      deleteMany: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; notEqual: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; lessThan: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; lessThanEqual: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; greaterThan: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; contains: <K extends QueryableKeys<Comments>>(field: K, value: ExtractQueryValue<Comments[K]>) => string; search: <K extends QueryableKeys<Comments>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Comments>>(field: K) => string; isNotNull: <K extends QueryableKeys<Comments>>(field: K) => string; startsWith: <K extends QueryableKeys<Comments>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Comments>>(field: K, value: string) => string; between: <K extends QueryableKeys<Comments>>(field: K, start: ExtractQueryValue<Comments[K]>, end: ExtractQueryValue<Comments[K]>) => string; select: <K extends keyof Comments>(fields: K[]) => string; orderAsc: <K extends keyof Comments>(field: K) => string; orderDesc: <K extends keyof Comments>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[]; transactionId?: string }) => Promise<{ total: number; rows: Comments[] }>;
    };
    "votes": {
      create: (data: {
        "voter_id": string;
        "target_id": string;
        "target_type": VotesTargetType;
        "value"?: number | null;
      }, options?: { rowId?: string; permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Votes>;
      get: (id: string) => Promise<Votes>;
      update: (id: string, data: Partial<{
        "voter_id": string;
        "target_id": string;
        "target_type": VotesTargetType;
        "value"?: number | null;
      }>, options?: { permissions?: (permission: { read: (role: RoleString) => string; write: (role: RoleString) => string; create: (role: RoleString) => string; update: (role: RoleString) => string; delete: (role: RoleString) => string }, role: { any: () => RoleString; user: (userId: string, status?: string) => RoleString; users: (status?: string) => RoleString; guests: () => RoleString; team: (teamId: string, role?: string) => RoleString; member: (memberId: string) => RoleString; label: (label: string) => RoleString }) => string[]; transactionId?: string }) => Promise<Votes>;
      delete: (id: string, options?: { transactionId?: string }) => Promise<void>;
      list: (options?: { queries?: (q: { equal: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; notEqual: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; lessThan: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; lessThanEqual: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; greaterThan: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; greaterThanEqual: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; contains: <K extends QueryableKeys<Votes>>(field: K, value: ExtractQueryValue<Votes[K]>) => string; search: <K extends QueryableKeys<Votes>>(field: K, value: string) => string; isNull: <K extends QueryableKeys<Votes>>(field: K) => string; isNotNull: <K extends QueryableKeys<Votes>>(field: K) => string; startsWith: <K extends QueryableKeys<Votes>>(field: K, value: string) => string; endsWith: <K extends QueryableKeys<Votes>>(field: K, value: string) => string; between: <K extends QueryableKeys<Votes>>(field: K, start: ExtractQueryValue<Votes[K]>, end: ExtractQueryValue<Votes[K]>) => string; select: <K extends keyof Votes>(fields: K[]) => string; orderAsc: <K extends keyof Votes>(field: K) => string; orderDesc: <K extends keyof Votes>(field: K) => string; limit: (value: number) => string; offset: (value: number) => string; cursorAfter: (documentId: string) => string; cursorBefore: (documentId: string) => string; or: (...queries: string[]) => string; and: (...queries: string[]) => string }) => string[] }) => Promise<{ total: number; rows: Votes[] }>;
      createMany: (rows: Array<{
        "voter_id": string;
        "target_id": string;
        "target_type": VotesTargetType;
        "value"?: number | null;
      } & { $id?: string; $permissions?: string[] }>, options?: { transactionId?: string }) => Promise<{ total: number; rows: Votes[] }>;
      updateMany: (data: Partial<{
        "voter_id": string;
        "target_id": string;
        "target_type": VotesTargetType;
        "value"?: number | null;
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
