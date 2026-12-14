# UsteDev — full system overview

*Last updated: comment pages, profile Insights, post views, and Saved Items added (phone verification, forgot-password, and Builders remain paused — see "Paused" below).*
*Live: https://ustedev.vercel.app · Code: https://github.com/kingenious0/ustedev*

## 1. What UsteDev is

A **campus-only developer community for AAMUSTED (Kumasi) student developers**. Reddit-style feed + Indie Hackers energy: students post projects and discussions, find collaborators, join topic communities, and speak anonymously in Secrets. The whole product promise: a small, dense, honest space that feels hand-made — not a noisy global platform, not a corporate SaaS template.

Core loop: **sign up with your index number → post what you're building → get votes/comments → find collaborators → ship together.** Secrets are the pressure valve: anonymous to everyone except admins.

## 2. MVP — what's built and live today

### Accounts & profiles
- Sign up: **username** (3–20 chars, lowercase letters/numbers/underscore, unique) + **index number** (10 digits, unique, never shown publicly) + **password** (8+ chars, 1 number, 1 symbol). Account works immediately — no email, no verification step.
- Sign in: **username or index number** + password. One generic error for any failure. Rate-limited attempts (login, signup).
- Profile (`/u/<username>`): avatar (uploaded photo, or initial on a username-derived colour), bio, skills tags, "open to collaborate" badge, **Developer Reputation** stats strip (Projects Shipped · Comments · Upvotes Received — denormalized counters, monospace, no pills), Joined Month Year + followers, follow/unfollow, tabs for Posts / Projects / Comments / Hidden / **Insights** (owner-only), edit profile (bio, skills, avatar upload, open-to-collab toggle).
- Settings (`/settings`): basic — edit profile fields + sign out.
- Banned accounts: cannot effectively log in; all mutations (post/vote/comment) are blocked server-side.

### Feed (`/`)
- Mixed timeline: projects, discussions, secrets in one stream.
- Sort: **Hot** (score decayed by age), **New**, **Top**. Filter: All / Projects / Discussion / Secrets.
- Inline composer card → full composer. Pagination ("Load more").
- Right rail: **Looking for collaborators** (real collab posts). Footer line.

### Posts, projects, discussions
- Post types: **Text** (discussion), **Link** (discussion with a link card), **Project** (title, body, repo URL required, live URL optional, tech-stack tags, status Shipped/In Progress/Abandoned, looking-for line, collab intent).
- **Attachments** on posts/projects: images (png/jpg/webp) and files (pdf/zip), up to 5 files, 10 MB each (limits in `src/lib/attachment-config.ts`). Server validates real file content (magic bytes), previews with reserved aspect ratios, files show name/type/size + Download.
- Post detail: reading text, attachment gallery + file rows, repo/live/link card, vote bar, share (copy link), inline report, **Edit post** for the author (`/submit?edit=<id>`), and an author-only **Post insights** card (views/upvotes/comments/saves + last-7-days bars).
- Projects page (`/projects`): status chips, "Open to collab" chip, tech-stack filter, sort (Most upvoted / Newest), popular-stacks rail (real counts).

### Votes & comments
- Up/down votes on **posts, projects, secrets, and comments**. One vote per user per item (enforced by a unique DB index), tap again to remove, switch direction to flip. Optimistic UI with rollback; score animates briefly.
- Comments are **threaded** (reply to a comment, indent line), each with vote pill, Reply, collapse, OP badge on the post author's comments. Comment counts stay in sync everywhere. Authors can **edit** (inline, "edited" marker) or **delete** their own comments from the ⋯ menu.
- **Single-comment pages** (`/post/[id]/comment/[commentId]`): one comment and its replies, permalinked from notifications — post context card, "viewing one comment" notice, ancestors (last 5 shown, "Continue thread" beyond), paginated direct replies (10/page), reply composer, `[deleted]` tombstones.

### Collab board (`/collab`)
- Filtered view: **All / Looking for teammates / Looking to join**.
- Lists projects marked open to collab plus people looking to join teams, each showing the "Looking for: …" line.
- **"I can help"** button on a post sends the author a collab-request notification with your username.

### Communities
- Index (`/communities`): card grid with tile, member count, Join/Joined; live search filter; **Create community** (name, slug, description — creator auto-joins).
- Community page (`/c/<slug>`): header card, join, its posts, about rail.
- Left rail lists your/top communities everywhere in the app.

### Secrets (`/secrets`)
- Anonymous posts: no author, no avatar, "anonymous · time", secret badge. Anyone-but-admins anonymity is enforced in the server serializer — `author_id` never reaches a normal client (verified by automated leak checks).
- **Images allowed** (png/jpg/webp only, max 5): re-encoded on upload with `sharp`, so **EXIF/location data is actually stripped** before storage. Composer says so because it's true.
- Replies are fully anonymous (`Anon · 1h`), no OP reveal, admins see authors in moderation only.
- Ground-rules and "why anonymous" rails.

### Views & insights (author only)
- Every post view is deduplicated per viewer (`post_views` unique per post+viewer) and rolled up daily (`post_views_daily`); the author's own views never count. Anonymous viewers get a viewer cookie.
- Authors see a **Post insights** card on their post (total views + last-7-days bars) and an **Insights** tab on their own profile: range chips (7/28 days), views/upvotes/comments/saves stats, **Views per day** chart, and a per-post table. Nobody else can open these (owner-only, silently falls back to Posts).
- Profile views are deduped per viewer per day in `profile_views` (self-views excluded); **Repo clicks** increment `posts.repo_clicks` via `/api/posts/[id]/repo-click`. Both show as 30-day tiles in the Insights tab, next to **Collab inquiries** (counted from `collab_request` notifications).
- Daily rows are pruned after 90 days by a Vercel cron (`vercel.json` → `/api/cron/prune-views`, protect with `CRON_SECRET`).

### Profiles
- Header: cover banner (`banner_url`, uploaded like avatars), overlapping avatar, display name, @handle + join date, bio, collab pill with `looking_for`, GitHub/portfolio links, and a 5-stat grid (projects shipped, posts, comments, upvotes received, followers).
- Tabs (URL-driven `?tab=`): **Posts** (with an 18-week activity heatmap and the pinned project), **Projects**, **Comments**, **Saved** (self only; others never see it), **Insights** (self only). Hidden items are reachable from the Saved tab.
- The edit modal (`ProfileEditor`) covers banner/photo upload, 160-char bio with counter, skills tag input, GitHub/portfolio, open-to-collab toggle, looking-for, and pinning one of your own projects. Profile visitors are counted by a client tracker (`ProfileViewTracker`).

### Saved Items
- Save posts, secrets, or comments from any ⋯ menu or Save button; `/saved` lists them grouped by type (resolver shared with the Hidden tab). Saves feed the author insights.

### Notifications (`/notifications`)
- Bell in the header with unread dot. Types: **replies** (incl. secret replies, shown as "Someone"), **@mentions**, **collab requests**, **follows**, milestones.
- Filters (All / Replies / Mentions / Collab requests), mark-all-read, unread highlighting.

### Search (`/search`)
- Header search (mobile: icon). Searches post titles, communities (slug), and people (handle). Basic substring search.

### Moderation & safety (admin only)
- Inline reporting everywhere (posts, secrets, comments): reason picker (Cruelty, Targeted harassment, Doxxing, Spam, Off-topic, Other) + optional note. No modals.
- Moderation panel (`/moderation`, admin-only, 404 for everyone else): Reports queue with full content and the real author revealed ("visible to you only"), Resolved log, Banned list. **Dismiss / Remove / Ban user** — note required for Remove/Ban. Banning records who/why and blocks the account.
- First admin: sign up, then `node scripts/promote-admin.mjs <username>`.

### Design & experience
- Dark-only design system, tokens only (no raw hex in components): canvas `#0e0e10`, amber accent `#f0b43c`, status badges, Geist + Geist Mono self-hosted, 12/8/5px radii, round avatars.
- Responsive: 3 columns ≥1024px, right rail hidden 768–1023px, single column + bottom tab bar (Feed/Projects/New/Secrets/Profile) below 768px.
- Accessibility: 44px touch targets, real buttons/links, 2px amber focus rings, `aria-pressed` on votes, labelled inputs, keyboard-operable OTP-free flows, `prefers-reduced-motion` respected. No gradients/glows/shadows/grain.
- **Installable PWA:** web app manifest (UsteDev, standalone, Ted icons 192/512 + maskable + apple-touch), service worker (`public/sw.js` — network-first navigations with `/offline` fallback, cache-first static assets, API/file downloads never cached), install button in the header when the browser offers installation, theme colour `#0e0e10`. Icons generated from `src/app/icon.svg` by `scripts/generate-pwa-icons.mjs`.

## 3. Paused (built as dormant groundwork, **off** for MVP until further notice)

These were implemented during the redesign, then paused on purpose. The database columns/tables remain (harmless), but no UI/API exposes them:

1. **📱 Phone verification at signup** — signup no longer asks for a phone number; no OTP step. *To resume:* connect a real SMS provider (e.g. Arkesel) behind the provider interface, then re-add the phone field + Verify screen. The `phone`/`phone_verified` columns and `otp_codes` table already exist.
2. **🔑 Forgot password via phone code** — removed from the UI (`/forgot` gone, no reset link). Locked-out users ask an admin. *To resume:* same SMS provider as above; the reset flow design is documented in git history (commit `ead9219`).
3. **🏗 Builders** — no Builders page, and the "Builders this week" feed card has been removed. *To resume:* a builders leaderboard page ranked by shipped projects (real query, no placeholder numbers).

## 4. Not built yet (future upgrades beyond the pauses)

- **DMs / direct messaging** (profile "Message" was deliberately omitted)
- **Save draft** (composer) — designed in references, not implemented
- **Mobile apps** (the web app is fully responsive; no Android/iOS builds)
- **Full settings**: account deletion, password change, email anything (there's intentionally no email in this system)
- **Advanced search**: full-text across post bodies (current search is title/slug/handle substring)
- **Real SMS sending** for the paused phone features (provider selection + credentials + per-message cost/limits for Ghana numbers)
- **Hot-sort tuning, image CDN/optimization, caching** — performance upgrades as real traffic grows

## 5. How the system is built (architecture)

```
Browser (Next.js React, Server + Client Components)
   │  fetch /api/*          ▲ server-rendered pages (RSC)
   ▼                        │
Next.js route handlers ──► Services (votes, comments+notifications,
   │                        moderation, attachments, follows...)
   │                              │
   └──────────────► Repositories (src/server/repos.ts — the ONLY
                    place that talks to the database)
                              │
                    Appwrite Cloud (Frankfurt) — TablesDB + Storage
                    Server API key only; the browser NEVER queries
                    Appwrite directly (that's what makes Secrets
                    anonymity + bans actually enforceable)
```

- **Stack:** Next.js 15 App Router · TypeScript · Tailwind CSS v3 · Appwrite (TablesDB + Storage + Auth) · Vercel hosting · GitHub Actions CI (lint + typecheck + build).
- **Auth internals:** users see username + index number; behind the scenes each account maps to a hidden synthetic email (`<username>@ustedev.internal`) because Appwrite Auth needs an email field. Session is an httpOnly cookie. Passwords are hashed by Appwrite.
- **Data model (tables):** `users` (username, index number, phone*, display name, banner, bio, skills, links, looking-for, pinned post, role, counts), `communities`, `community_members`, `follows`, `posts` (type/status/tech/looking-for/collab, repo clicks), `secrets` (author server-only), `comments` (threaded via parent_id, polymorphic target), `votes` (unique per user+item), `saves`, `hidden_items`, `post_views`, `post_views_daily`, `profile_views`, `attachments`, `notifications`, `reports`, `bans`, `otp_codes`* , `rate_limits`. (*dormant while paused.) Buckets: `avatars`, `attachments` (server-only; files served via `/api/files/[id]`).
- **Privacy guarantees:** `author_id` on secrets/anonymous comments and `student_id`/`phone` are stripped by the serializer (`src/server/serialize.ts`) for everyone except the owner/admins; secret images are re-encoded to strip EXIF; all authorization (ban/admin/ownership) is checked server-side on every mutation.
- **Row counts/score:** votes, joins, follows, comment counts and scores are denormalized counters updated transactionally-by-convention (idempotent vote records), with drift repairable by recomputation from source rows if ever needed.

## 6. Routes at a glance

| Route | What |
|---|---|
| `/` | Feed (Hot/New/Top × All/Projects/Discussion/Secrets) |
| `/post/[id]` | Post detail + threaded comments (+ author insights card) |
| `/post/[id]/comment/[commentId]` | Single comment page (thread + ancestors + paginated replies) |
| `/projects` | Projects directory |
| `/secrets`, `/secrets/[id]` | Anonymous secrets + replies |
| `/collab` | Collab board |
| `/communities`, `/c/[slug]` | Community index/detail |
| `/submit` | New post (Text/Link/Project) |
| `/u/[username]` | Profile (Posts/Projects/Comments/Hidden/Insights tabs) |
| `/saved` | Saved items (posts/secrets/comments) |
| `/founder/analytics` | Founder-only analytics (404 for everyone else) |
| `/notifications` | Notifications |
| `/search` | Search |
| `/settings` | Profile edit + sign out |
| `/moderation` | Admin panel |
| `/login`, `/signup` | Auth |
| *(paused)* `/verify`, `/forgot` | Phone OTP + password reset — returning in a later upgrade |

## 7. Run it / operate it

```bash
npm install
cp .env.example .env.local   # Appwrite endpoint/project + server API key
npm run seed                 # demo communities + content (dev only)
npm run dev                  # http://localhost:3000
npm run typecheck && npm run lint && npm run build
node scripts/promote-admin.mjs <username>   # make an admin (after they sign up)
node scripts/setup-redesign.mjs             # (re)apply redesign schema additions
```

Deploy: push to `main` → Vercel auto-builds. Required env (Vercel Production + Preview, and `.env.local` locally): `NEXT_PUBLIC_APPWRITE_ENDPOINT`, `NEXT_PUBLIC_APPWRITE_PROJECT_ID`, `NEXT_PUBLIC_APPWRITE_DB_ID`, `APPWRITE_API_KEY` (server-only secret — rotate it if it was ever shared).
