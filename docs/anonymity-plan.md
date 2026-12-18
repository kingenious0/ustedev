# UsteDev Anonymity Upgrade — Phase 0 Audit & Plan

**Status: PHASE 0 COMPLETE — audit only. No code, schema, or permission changes applied.**
Every schema/permission change below is a *proposal* awaiting founder approval before Phase 1.
Screenshots taken 2026-12-18: live site at 1280px (feed, profile) and 390px (secrets, feed, thread, profile),
signed-out view, via browser tool + headless Chrome. Working wording rule for the whole upgrade:
never "untraceable" — always **"Your name is never shown to other students."**

---

## 1. What exists today (verified in code)

- **Posts & comments are named.** `posts.author_id` (required) and `comments.author_id` (optional) sit on the content rows themselves.
- **Secrets are anonymous-to-students already** — separate `secrets` table, `author_id` stripped by server serializers for non-admins (`src/server/resolve-items.ts`), and comments on secrets carry `comments.is_anonymous`.
- **Everything goes through the server.** Browser never queries Appwrite directly; all tables are accessed with the server API key. `appwrite.config.json`: every table has **no client permissions listed and rowSecurity=false** — i.e. locked to the API key today. Sealed tables will follow the same lockdown plus explicit phase-7 unauthenticated-access tests.
- `PostCard` and most rows are **server components**; full `Users` rows only travel between server components. Client leaves receive primitives — *except* the leaks listed in §2.
- **Image uploads already strip EXIF/location** (`sharp(...).rotate().jpeg()` re-encode, `src/server/services.ts:272`). Keep this path for all uploads.

## 2. Exposure inventory — every place author identity can surface today

Severity is judged against the new rule: *anonymous author must never be exposed to students or admins, in any payload, screen, log, or analytics.*

| # | Surface | Current behaviour | Severity |
|---|---|---|---|
| E1 | **Comment OG/share metadata** (`post/[id]/comment/[commentId]/page.tsx:19-31`) | Title is literally `Comment by @username on '…'` + 150-char body excerpt in description | **HIGH** — breaks the moment comments become anonymous |
| E2 | **Moderation queue** (`src/app/moderation/page.tsx:36,84`) | `authorUsername` shown for every target incl. secrets; page copy says "Authors on secrets are visible here, and only here" | **HIGH** — violates "never in any admin UI" |
| E3 | **Founder analytics** (`src/app/founder/analytics/page.tsx`) | Per-user secret/comment counts (line 167), activity feed resolves secret/comment authors (230, 301), top-contributor sums keyed by `author_id` (185-212) | **HIGH** — reveals secret authorship patterns to an admin screen |
| E4 | **Comment tree to client** (`src/server/comments.ts:30`) | `adminAuthor` username serialized into `CommentNode` props for admin viewers | **HIGH** (admin payload) |
| E5 | **Notifications** (`notifications.actor_id`, `services.ts:48,160-254`) | Actor id stored + resolved to `@username` in UI; secrets partially protected (`actor=""` on secret paths, anonymous mentions pass `""`) | **HIGH** unless alias-only previews become mandatory |
| E6 | **Post views** (`post_views.viewer_id`, `services.ts:538-541`) | Stores viewer user-id *or* a persistent anon-cookie UUID per post view — a device identifier linked to content | **MEDIUM-HIGH** vs "no IP/device ids with anonymous content" |
| E7 | **Public profile** (`src/app/u/[username]/page.tsx:201-203,321-326,41-50`) | Public Posts + Comments tabs, activity heatmap (Posts tab), public `post_count` / `comments_count` / `upvotes_received`, achievements derived from those counters | **HIGH** once posts are anonymous (counts become a fingerprint) |
| E8 | **RSC/client-boundary discipline** | `publicUser()` serializer is sound for APIs (`student_id` self/admin only — but note: **admins currently receive `student_id` in payloads**, line 24). Full `Users` rows (incl. `phone`, `linked_github_account_id`) flow between server components; safe *only* while no client component receives them | **MEDIUM** — needs allowlisted view-models in Phase 1 to stay safe by construction |
| E9 | **PostHog analytics** (`PostHogProvider.tsx:59`) | `identify(userId, {username, role})`; autocapture + session replay on all pages. No custom `capture()` calls exist. Identity is linked to *browsing* of anonymous surfaces | **MEDIUM** — Phase 2: no identity on composer/anonymous flows; drop username from identify props |
| E10 | **Rate limiting** (`src/server/ratelimit.ts:27`) | Falls back to `x-forwarded-for` IP keys for unauthenticated traffic | **MEDIUM** — anonymous-content limits must key on account id only |
| E11 | **Search** (`src/app/search/page.tsx`, `resolve-items.ts`) | Secrets included with author gated to self/admin; posts render full author server-side | **MEDIUM** — becomes alias-only for anonymous results |
| E12 | **Push notifications** | Preview = sliced post body/title via FCM (server-side). Body text isn't identity, but display text must never include an author for anonymous content | **LOW-MEDIUM** — alias display text in Phase 4 |
| E13 | **Attachments** (`attachments.uploader_id`) | Uploader stored server-side; rows only queried server-side today. EXIF stripped ✓ | **LOW** — keep out of all view-models |
| E14 | **Votes/saves** | `voter_id`/`user_id` stored server-side; UI shows counts + own-vote only ✓ pattern is correct | **LOW** — keep; never expose voter lists (none exist) |
| E15 | **Bot system** | 15 fake student accounts; `bot_logs` records actor/targets (server DB); admin Bot Activity screen shows bot usernames. Bots are *visible personas*, incompatible with the new model | Phase 6 — replace with single labelled Team account |
| E16 | **Server logs** | App-level logs are status-only diagnostics (no values) ✓. Platform logs (Vercel/Appwrite) inherently see request metadata — outside app control, covered by honest Privacy page wording | **LOW** (documented, never claimed "untraceable") |
| E17 | **Share button / OG for posts** | Post metadata = title only ✓. Share uses URL+title | **LOW** — re-verify in Phase 7 |
| E18 | **Dev playground** (`/dev/ui`) | Dummy fixtures with fake `author_id`, dev-only 404 in prod | **LOW** — update fixtures in Phase 2/3 |

Also verified: no public JSON API returns post rows (mutations return `{ok, id}`); feed/thread data flows through RSC server components, so the fix concentrates on **view-models at the server→client boundary** and the tables below.

## 3. Current schema (relevant tables, from generated types)

- **users**: username, username_lower, student_id, phone, phone_verified, role, is_founder, display_name, avatar/banner (+file ids), bio, skills, github_username, portfolio_url, looking_for, pinned_post_id, is_open_to_collab, flair_level/dept, is_usted_verified, counters (post_count, comments_count, upvotes_received, shipped_count, follower_count), notify_secrets, notify_community_posts, is_bot, bot_persona, linked_github_account_id
- **posts**: author_id (required), community_id (optional), type enum (`project|discussion`), title, body, tech_stack, repo_url, live_url, link_url, looking_for, collab_intent, is_open_to_collab, compensation, status (shipped|in_progress|abandoned), upvotes, comment_count, repo_clicks, is_pinned, pinned_at, is_removed, edited_at, attachment_ids
- **comments**: target_id, target_type (`post|secret`), author_id (optional), body, is_anonymous (exists!), parent_id, is_removed, score, edited_at
- **secrets**: author_id, body, upvotes, comment_count, is_removed, attachment_ids
- **votes**: voter_id, target_id, target_type, value · **saves/hidden_items**: user_id + target
- **notifications**: recipient_id, actor_id (optional), type, target_type/id, preview, is_read
- **reports**: reporter_id, target, reason, note, status, action, moderator_note, reviewed_by · **bans**: user_id, reason, banned_by, is_active
- **attachments**: file_id, target, name, mime, size, kind, uploader_id
- **post_views** (post_id+viewer_id), **post_views_daily** (aggregate), **profile_views** — see E6
- **communities / community_members** (role member|admin, created_by), **follows**, **collab_tasks**, **announcements**, **bot_logs/bot_schedule/bot_settings**, **rate_limits**, **push_devices**, **otp_codes**

## 4. PROPOSED schema changes (Phase 1 — NOT applied, approval required)

### 4.1 posts
| Change | Type | Notes |
|---|---|---|
| `type` add values | enum += `post`, `poll`, `question` | Existing `discussion` rows migrate to `post` (named, see §6). `project` unchanged, always named |
| `is_anonymous` | bool, default `true` | Server forces `false` for `project` regardless of input |
| `author_id` | make **nullable** | Set only for named posts/projects. Anonymous posts: `NULL` here, link only in sealed table |
| `poll_options` | string[] optional | 2–4 options, validated server-side; only for `poll` |
| `community_id` | already optional | Confirm nullable in DB during migration (generated type shows optional); absent = Campus feed |

### 4.2 comments
| Change | Type | Notes |
|---|---|---|
| `is_anonymous` | bool, default `true` | Column exists; default flips for new comments |
| `author_id` | stays nullable | Set only for named comments |
| `alias_name` | string optional | **Public-safe display snapshot** ("Anonymous Kenkey") — contains no identity; stable after edits/config removals |

### 4.3 votes
| `poll_option` | int optional | Which poll option a vote chose; counts-only in UI, voter rows server-side as today |

### 4.4 NEW sealed tables (server-only: no client permissions, API-key access only — same lockdown as every current table)
| Table | Columns | Purpose |
|---|---|---|
| `sealed_post_authors` | post_id (unique), author_id, alias_name, created_at | Own-post edit/delete, "Your posts", reply notifications, strikes join, emergency review |
| `sealed_comment_authors` | comment_id (unique), author_id, alias_name, thread_post_id, created_at | Own-comment edit/delete, notifications, OP determination input |
| `sealed_thread_aliases` | thread_post_id, user_id, alias_name — unique(thread,user) | One alias per person per thread; the user↔alias mapping itself is sealed |
| `alias_names` | name, is_active, created_by, created_at | **Founder-editable from Founder Analytics** (add/deactivate). Assignment reads active names only; stored snapshots never change when a name is removed |
| `user_risk` | user_id (unique), strikes, banned_until, updated_at | Strikes/bans server-side (kept OUT of `users` so it can never ride along in a user payload) |
| `unseal_audit_log` | admin_id, target_type, target_id, reason, created_at | Written by the server-side unseal script only |
| `app_config` | key, value_json | Rate limits, auto-hide thresholds, self-harm keywords, support-contact placeholders — one config home, founder-tunable |

**Unseal:** a standalone server script (not a UI, not an API route): requires a typed written reason ≥ some minimum length, writes `unseal_audit_log` *before* printing the author to the operator's terminal. No admin screen can call it.

### 4.5 notifications
No schema change: rule enforced in code — anonymous-origin notifications always store `actor_id=""` and `preview` uses alias text ("Anonymous Kenkey replied to your post").

### 4.6 post_views (E6 fix)
For anonymous posts: stop writing per-viewer `post_views` rows; count only into `post_views_daily` aggregates (no viewer key). Named posts keep the current behaviour. Profile views unchanged (profile is named space).

## 5. Alias assignment (server-side, per brief's AUTOMATIC FOOD NAMES rules)

- **Source list:** `alias_names` table, seeded with the founder's provided list (§10). Founder can add/deactivate names from Founder Analytics without redeploy; assignment reads active names only.
- **Assignment:** first participation in a thread → `crypto.randomInt` pick from active names minus names already used in that thread (from `sealed_thread_aliases`). **Never derived from user/post ids or hashes** — unrecomputable by design.
- **Stability:** snapshot string stored on `sealed_thread_aliases` + copied to `sealed_*_authors.alias_name` and onto comment rows (`alias_name`). Renames/removals in config never alter existing threads.
- **Overflow:** all names taken → `Anonymous Kenkey 2`, `3`, …
- **Display:** in-thread `Anonymous <Name>` (+ `· OP` for the post author, decided server-side by comparing sealed author — never server-sent as a user id). Feed rows show plain "Anonymous" per brief. Colour = hash of the *name string* into the 8-colour community palette (name-public, identity-free); avatar = coloured circle + first letter of the food name. No emoji.
- **Curation:** provided list screened against brief rules (only brand exception: Indomie, as instructed; no people names; no tribal/religious mockery entries). Founder can deactivate anything from Founder Analytics.

## 6. Migration plan (Phase 1, approval required — counts verified before/after each step)

1. **Add** new columns/tables (§4). No destructive changes yet.
2. **Named backfill:** existing `discussion` posts → `type=post`, `is_anonymous=false`, keep `author_id`. Existing `project` posts → `is_anonymous=false`. Existing post-comments stay named (`is_anonymous=false`, author kept).
3. **Secrets → anonymous posts:** each secret becomes a `posts` row (`type=post`, `is_anonymous=true`, `author_id=NULL`, body/attachments/upvotes/comment_count carried over; **preserve the secret's `$id` as the post `$id`** so existing links and comment targets keep working — decision flagged in §11). Signature sealed row created from `secrets.author_id` + a thread alias for the OP. Comments with `target_type=secret` remap to `post` with the same target id; their authors get sealed rows + thread aliases (OP commenters get `· OP`).
4. **Verify:** row counts per type before/after; zero anonymous rows with non-null `author_id`; zero sealed rows missing; spot-check three migrated threads end-to-end.
5. **Deprecate:** `secrets` table + `/secrets` routes become redirects to the Campus feed (Phase 3 removes nav). Table dropped only in a later cleanup phase after bake-in.

## 7. API / view-model changes (Phase 1–2)

New server-side view-models — the *only* shapes allowed to cross into client components:
- `NamedAuthorView` { id, username, displayName, avatarUrl, verified, flair, role } — built from `publicUser()` minus `student_id` entirely (admin branch also loses `student_id`: no UI needs it).
- `AliasAuthorView` { aliasName, colourIndex, isOp } — no ids at all.
- `PostView` / `CommentView`: content fields + exactly one author view; never `author_id`, `student_id`, `phone`, `linked_github_account_id`, `uploader_id`, `voter_id`.
Endpoints: create-post accepts `is_anonymous` (default true; forced false for projects), `type`, optional `poll_options`; create-comment accepts `post_as_me` + `confirm_op_reveal` (see §8). Report endpoints dedupe per reporter. Moderation queue payload contains **no author fields at all**.

## 8. UI design direction (Phases 2–4, per brief + UI standard)

- **Composer identity row:** anonymous icon + "Posting anonymously. You'll appear as a random Anonymous name." + switch "Post as @username" (OFF default, resets every open). ON → inline amber notice fades in 150 ms: eye icon + "Everyone will know you posted this." — 13px amber text, `#2a2110` bg, `#4a3a14` hairline (founder-specified exception to token-only colours; everything else from tokens). Projects composer: no switch, static "Projects are posted under your name."
- **Comment identity:** compact "Anonymous" chip (switches to "@username" + same notice). **OP-reveal edge case:** if viewer is the sealed OP and flips to named, stronger notice "This will reveal you as the author of this post." + explicit confirm button; server rejects named OP comments in-thread without the confirmation flag. Server decides OP-ness; client never learns the mapping.
- **Feed:** Campus feed default (all communities + community-less); filters All / Posts / Polls / Projects; Secrets nav item removed; anonymous rows show neutral glyph + "Anonymous" + community/time. Long Welcome card replaced with the brief's two lines.
- **Thread:** alias avatar (coloured circle + initial) + "Anonymous Kenkey", `· OP` chip, named comments unchanged.
- **Profile:** public = identity block + Projects only (pinned included); remove Posts/Comments tabs, heatmap, public counts. Owner-only: "Your posts" (sealed join, labelled "Only you can see this"), Saved, Insights (incl. anonymous-post insights via sealed join, owner-only).

## 9. Moderation & safety config proposals (Phase 5 — founder tunable in `app_config`)

- Auto-hide: **3 distinct reporters** (posts/comments), **2 for image content** — hidden pending review, restore/remove/remove+strike actions.
- Rate limits (per account; propose, founder adjusts): established — posts 10/hr, comments 40/hr, votes 180/hr, reports 15/hr; **accounts <48h** — posts 2/hr, comments 10/hr, votes 40/hr, reports 5/hr. Keyed on account id only.
- Strikes: strike on "remove with strike"; 3 strikes → 7-day ban, 6 strikes → 30-day ban (ban writes `user_risk.banned_until`; enforced in `requireActiveUser`).
- Self-harm keywords (config list): author sees supportive message with **placeholder** contacts (founder supplies real USTED counselling/emergency contacts — nothing invented); content flagged for review, author never exposed.
- Rules page (linked from composer + signup) and Privacy page (plain-language sealed-link explanation + rare unseal circumstances) — copy drafted in Phase 5.

## 10. Alias seed list (founder-provided, initial `alias_names` seed — founder can add/deactivate via Founder Analytics)

Indomie, Sandwich, Egg Sandwich, Kenkey, Ice Kenkey, Waakye, Shito, Kelewele, Gob3, Banku, Fufu, Jollof, Fried Rice, Hausa Koko, Tom Brown, Bofrot, Chinchinga, Fried Yam, Red Red, Tuo Zaafi, Light Soup, Groundnut Soup, Palm Nut Soup, Okro Soup, Kontomire, Ampesi, Fried Plantain, Boiled Plantain, Yam Balls, Tatale, Kaklo, Apapransa, Akple, Eto, Ayoyo, Garden Egg, Gari Soakings, Koose, Kooko, Sobolo, Brukina, Pure Water, Fried Fish, Grilled Tilapia, Khebab, Suya, Gizzard, Beans, Rice Balls, Omotuo, Tea Bread, Butter Bread, Sugar Bread, Meat Pie, Sausage Roll, Doughnut, Noodles, Spaghetti, Omelette, Hot Dog, Burger, Pizza, Shawarma, Wings, Fries, Popcorn, Biscuit, Toffee, Ice Cream, Pancake, Pawpaw, Mango, Pineapple, Watermelon, Orange, Coconut, Tigernut, Groundnut, Cashew, Fig, Avocado, Tomato, Pepper, Ginger, Cassava, Cocoyam, Plantain, Yam

82 names. Overflow numeration covers threads larger than the active list.

## 11. Decisions needed from founder before Phase 1

1. **Secrets ID preservation:** migrate secrets keeping their existing `$id` as post ids (links/comments keep working) — recommended, needs Appwrite custom-ID create (server key supports it).
2. **Poll votes:** one vote per user, changeable until poll closes? Proposal: changeable, counts only ever shown.
3. **Question type:** behaves like a post (comments = answers), OP alias in thread as usual — proposal.
4. **Following tab:** hide until following ≥1 user *or* community (brief says user/community follow both count) — proposal.
5. **Rate-limit/strike numbers** in §9 — adjust freely; they live in config.

## 12. Phase plan (stop-and-wait between phases, screenshots 1280 + 390, checks each phase)

- **Phase 1** Data layer: migration script (shown before running), sealed tables, alias engine + tests, view-models, API changes.
- **Phase 2** Composer + comment identity switch/warnings/OP-confirm; PostHog identity hygiene on composer flows.
- **Phase 3** Campus feed default, filters, thread alias/OP rendering, Secrets nav removal + redirects, Welcome two-liner.
- **Phase 4** Profile split (public Projects-only vs private Your posts/Saved/Insights), alias notification text.
- **Phase 5** Reports, auto-hide, sealed moderation queue, strikes/bans, rate limits, rules + privacy pages, self-harm support message.
- **Phase 6** Seed reset: 15 fake personas retired → one labelled **UsteDev Team** account posting discussion prompts/polls only; founder alias-name management UI; founder analytics de-identified for anonymous content.
- **Phase 7** Privacy leak test (network panel + page source, normal user *and* admin, APIs, notifications, search, share/OG, logs, image metadata, unauthenticated sealed-table probes) + written report.

*Beyond-brief changes made in Phase 0: none (docs/audit only). Screenshots live outside the repo (Temp) and are shown in chat.*
