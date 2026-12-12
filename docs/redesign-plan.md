# UsteDev redesign — Phase 0 audit & plan

Status: **Phase 0 complete. No UI code changed.** Waiting for go-ahead (`next`) before Phase 1/2 work.
Design references live in `design-reference/` (11 HTML files + README, extracted from the supplied zip).

---

## 1. Current stack (audit)

| Layer | Current state |
|---|---|
| Framework | Next.js 15.5 (App Router), React 19, TypeScript 5.7 strict |
| Router | File-system App Router under `src/app/`; all pages server-rendered/dynamic |
| Styling | Tailwind CSS v3 (`tailwind.config.ts`, tokens from the *old* Stitch design: `#0c0c0d` canvas, system-ui 13px, 0px radius, square avatars, grain overlay). No CSS-in-JS. |
| Component library | None (by design decision in v1). 15 hand-built components in `src/components/` |
| Data layer | `src/server/repos.ts` (only place Appwrite is queried) on top of the Appwrite-generated typed SDK (`src/server/generated/`); `src/server/services.ts` for voting/join/follow/moderation business logic; `src/server/serialize.ts` strips `author_id`/`student_id` for non-admins |
| Database | Appwrite Cloud (Frankfurt), TablesDB `ustedev_db`, schema in `appwrite.config.json` (10 tables, locked-down permissions, server API-key access only). Browser never queries Appwrite directly. |
| Auth | Appwrite Auth via server route handlers with synthetic `<username>@ustedev.internal` emails (invisible to users); httpOnly session cookie. Fields today: username + student ID (10 digits) + password. No email, no phone, no OTP, **no rate limiting**. |
| File storage | Appwrite Storage bucket `avatars` only (png/jpg/webp, 2 MB, server-validated by MIME type, public read). No post attachments exist. |
| Hosting | Vercel (production: ustedev.vercel.app), auto-deploys from GitHub `main`. Env vars set for Production + Preview. |
| Commands | `npm run dev` / `build` / `start` / `typecheck` (`tsc --noEmit`) / `lint` (script exists but **no ESLint config in repo** — `eslint-config-next` is installed but unused; lint needs fixing in Phase 2) / `seed`. **No test runner present** — verification today is typecheck + build + manual E2E (24 checks scripted ad-hoc in v1, since removed). CI (`.github/workflows/ci.yml`) runs typecheck + build. |

Current components: `TopBar`, `Grain`, `Avatar` (square, initials), `VoteControl` (▲▼ glyphs), `PostCard`/`SecretCard`, `CommentThread`, `CommentForm`, `ReportInline`, `ShareButton`, `InlineComposer`, `SubmitForm`, `ToggleButtons` (Join/Follow), `ProfileEditor`, `ModerationClient`, `EmptyState`. All of these get rebuilt or replaced in Phase 2–3; none should be carried over visually.

## 2. Existing screens/routes ↔ design references

| Route | Screen | Reference | Layout in reference |
|---|---|---|---|
| `/` | Feed | `Main.html` | 3-col 196/1fr/300, max 1180 |
| `/post/[id]` | Post detail | `Post.html` | 1fr/300, max 1080 |
| `/projects` | Projects | `Projects.html` | 3-col 1180 |
| `/secrets` | Secrets feed | `Secrets.html` | 3-col 1180 |
| `/secrets/[id]` | Secret detail + replies | (part of `Secrets.html` + `Post.html` comment patterns) | — |
| `/communities` | Communities | `Communities.html` | 196/1fr, max 1000, 2-col card grid |
| `/c/[slug]` | Community detail | **not designed** (Phase 8) | — |
| `/collab` | Collab board | **not designed** (Phase 8) | — |
| `/submit` | New post | `NewPost.html` | 1fr/300, max 1080 |
| `/u/[username]` | Profile | `Profile.html` | 3-col 1180 |
| — | Notifications | `Notifications.html` | 196/1fr, max 1000 — **route does not exist yet** |
| `/signup` | Sign up | `Signup.html` | 50/50 split auth |
| `/login` | Sign in | `Login.html` | 50/50 split auth |
| — | Verify phone | `Verify.html` | 50/50 split auth — **route/flow does not exist yet** |
| — | Forgot password | (in `Login.html` copy only) | **does not exist yet** |
| `/moderation` | Moderation (admin) | **not designed** (Phase 8) | — |
| `404`/`error` | Error & empty states | **not designed** (Phase 8) | — |
| settings, search, builders | — | not designed, some not in app | Phase 8 / deferred |

Reference-only elements with no backing feature today: header **Search** (`Main.html` etc.), **Save** action on rows, **Save draft** (`NewPost.html`), **Text/Link/Project** tabs (`NewPost.html`), **Message kwame** (`Profile.html`), **I can help** collab-request button (`Post.html` right rail), **Create community** + community search (`Communities.html`), **Hot** sort (`Main.html`), **Mark all read** + notification types (`Notifications.html`). See §4.

## 3. Design system delta (old → new)

This is a full visual replacement, not a reskin: Geist/Geist Mono self-hosted (was system-ui/mono), body 15px & reading 16.5px (was 13px), page titles 26–28px/600 (was 18px), rounded cards/buttons/inputs (12/8px, was 0px), round avatars with username-hash colours (was square `#2a2a2c` initials), 3-column shell (was single 720px column), filled status badges + tag chips (was bare mono text), grain overlay **removed** (forbidden in new system), header gains search + sticky blur bar at 56px. Token values in the brief match the HTML references (verified: canvas `#0e0e10`, accent `#f0b43c`, badge palettes, vote pill `#19191c`, row hover `#141417`, etc.). One reference detail to honour: the Secret post button in `Secrets.html` is lavender (`#c4a8ff`), but the brief says amber is the *only* accent — **brief wins**; secret CTA stays amber, lavender only for the secret badge.

## 4. Conflicts with current data model / auth (must resolve per phase)

### Auth (Phase 7 — biggest work item)
1. **Phone numbers don't exist.** `users` has no `phone` column. New flow needs: `phone` (E.164, unique), `phone_verified` (bool). *Migration M-AUTH-1 (show before applying).*
2. **Index number isn't unique.** `student_id` exists (10-digit, validated) but only `username_lower` has a unique index. Sign-in-by-index-number and the signup spec need a unique index on `student_id`. *Part of M-AUTH-1.* (Existing rows: seed users already migrated to unique 10-digit IDs; real accounts checked at migration time.)
3. **Username rule tightens to lowercase-only.** Current regex allows `A-Z` — the existing admin account is `Kingenious`. *Decision needed:* lowercase-normalize existing usernames at migration (admin becomes `kingenious`; login was already case-insensitive via synthetic email, so no one gets locked out — only display casing changes), or grandfather mixed-case. Recommendation: normalize.
4. **No OTP anywhere.** Verify screen, resend timer, forgot-password-by-code all need an OTP store (code hash, expiry, attempts, send rate-limit) behind a provider interface. *No SMS provider is configured in the repo (no Twilio/Arkesel/etc. keys).* Plan: `src/server/otp/` interface + a dev provider that logs the code server-side (never returned in prod responses) until a real provider + credentials exist. *Decision needed: which provider (e.g. Arkesel/Mtech/Twilio) before this can go live for real users.*
5. **Sign-in identifier:** today username only. New: resolve "username or index number" → user → synthetic email, still requiring the password (spec: never index number alone). Current login errors are already generic (`"Those details don't match."`), except the deliberate 403 "account is banned" case — *decision needed* whether banned stays distinct (it leaks account existence, but banning is public knowledge anyway) or folds into the generic error.
6. **Rate limiting: none exists** on login/signup/OTP-send (Appwrite defaults only). Proposal: DB-backed fixed-window limiter table (no new infra dependency; Vercel serverless makes in-memory unreliable). *Part of M-AUTH-1.*
7. **Existing users have no phone.** Requiring verification for everyone locks out existing accounts (incl. the admin). Proposal: `phone` nullable; verification required at next signup/password-reset only; existing users prompted once to add a phone (settings, Phase 8). *Decision needed.*
8. Enumeration: signup currently returns distinct "username taken" errors. Spec's generic-error rule is stated for sign-in; keep signup errors specific (needed for UX) but ensure sign-in is fully generic.

### Votes & comments (Phase 3)
9. **Comment votes don't exist.** `votes.target_type` enum is `post|secret` only; comments have no score column. Needs enum + `comments.score` (or reuse pattern). *Migration M-VOTE-1.*
10. **Threading is half-built:** `comments.parent_id` exists and rendering indents children, but creation always sends `parent_id=""` and there's no Reply UI, collapse, or OP logic. Phase 3 wires Reply → nested create.
11. **OP badge on secret replies conflicts with anonymity.** Current product rule: no OP reveal on secrets, ever. A server-computed `is_op` boolean wouldn't reveal identity but *would* publicly link "this Anon is the OP". Recommendation: OP badge on posts only; never on secrets (admins still see authors via moderation serializer). *Decision needed if you want it on secrets too.*
12. Vote enforcement is already DB-level (unique index on voter+target+type) — keep, extend to comments.

### Attachments (Phase 4)
13. **No attachments exist.** Only the `avatars` bucket (Appwrite Storage — so storage *does* exist, just needs new bucket(s)). Posts/secrets/comments have no attachment columns. Proposal: `attachments` JSON/array column on posts+secrets (`{file_id,name,mime,size,kind}`), new bucket `attachments` (images+pdf/zip, 10 MB), plus a *separate* restricted handling for secret images (re-encode strips EXIF). Secret images specifically need re-encoding server-side — **needs an image library (`sharp`)**; it's not installed. That's the one justified new dependency (or Appwrite image transformations if they guarantee metadata removal — to verify in Phase 4, `sharp` is the reliable path). Magic-byte validation server-side for all uploads.
14. Limits (5/post, 10 MB, types) go in one config file, e.g. `src/lib/attachment-config.ts`, per brief.

### Other screens / features in references with no backend (Phases 5–8)
15. **Notifications:** no `notifications` table, no event generation (replies, mentions `@user` parsing, collab requests, vote milestones, secret replies). Needs *Migration M-NOTIF-1* + generation points in comment/vote/follow services. Phase 6.
16. **"I can help" / collab requests** (`Post.html`): no model. Either ride the notifications table (`type=collab_request`) or defer the button. *Decision needed.*
17. **Save/bookmark** on rows (`Main.html`): no model. Small `saves` table if wanted. *Decision needed — cheap to add, but it's scope.*
18. **Save draft** (`NewPost.html`): no drafts model. *Decision needed — recommend deferring (hide button) rather than half-building.*
19. **NewPost tabs mismatch:** reference has Text/Link/Project; app has Project/Discussion/Secret (secret composed on Secrets page per its own reference). Mapping proposal: Text→Discussion, Project→Project, **Link→?** — posts have no generic URL field (projects have repo/live). Recommend: drop the Link tab (project posts already carry links) or repurpose as "Link post" needing a `link_url` column. *Decision needed.*
20. **Search:** header search in every reference, mobile becomes icon-only — but no search exists and it was out of v1 scope. Voice rule says no placeholder UI. Options: (a) build minimal search (posts/people/communities) in Phase 8 and ship a non-functional-looking *disabled* header until then — risky placeholder; (b) omit search from header until Phase 8. Recommend (b), then build it properly in Phase 8.
21. **Hot sort** (`Main.html` segmented control): app has New/Top. Hot needs a ranking formula over score+age (computed in query layer; no schema change). Phase 3.
22. **Profile fields:** reference shows "Computer Science, level 300" — app has free-text `bio` only. Either render from bio (current) or add `programme`/`level` columns (*Migration M-PROFILE-1, optional*). "**Message kwame**" button implies DMs — out of scope; omit in rebuild.
23. **Create community** button + community search (`Communities.html`): no creation UI/backend flow exists (communities are seed-created). *Decision needed:* build creation in Phase 5 (small) or hide button. Recommend build — it's ~1 endpoint + form.
24. **Right-rail cards must be real:** "Looking for collaborators" → real `collab_intent` query ✅; "Builders this week" → shipped-count-by-author last 7 days (real query, doable Phase 3); "Popular stacks" → `tech_stack` counts (real). No invented numbers.
25. **Avatar uploads vs letter avatars:** references show letter-on-hash-colour; app currently supports uploaded avatar images. Proposal: uploaded image wins when present, hash-letter otherwise (keeps ProfileEditor upload useful). *Decision needed only if you want uploads gone.*

## 5. Per-phase plan (as briefed, with repo-specific notes)

- **Phase 1 — Plan (this file).** ✅
- **Phase 2 — Tokens, fonts, base components, AppShell.** CSS variables in `globals.css` mapped through Tailwind v3 config (no raw hex in components); Geist/Geist Mono self-hosted via `next/font/local` with vendored woff2 in `src/fonts/` (`font-display: swap`, system fallback stack) — no new dependency. Add `eslint.config.mjs` so `npm run lint` actually works. Build: `AppShell` (56px sticky header w/ blur, left rail nav, optional right rail, mobile bottom tab bar), `VotePill`, `Badge`, `Tag`, `Avatar` (hash colour), `Button` (primary/chip), `Input`/`Field`, `Tabs`/`Chips`, `Icon` set (inline stroke SVG 1.7px, hand-rolled — no icon library needed), `Skeleton`, `EmptyState`. Remove `Grain`. Old components/pages temporarily keep working on old tokens? No — tokens switch atomically; pages break visually until rebuilt per screen, which is fine since each phase ends with a working build (pages get minimal token-compatible wrappers as needed). Actually safer sequencing: token swap + shell lands with Feed (Phase 3) so the app never looks half-broken in between. *Will confirm approach at Phase 2 kickoff.*
- **Phase 3 — Feed + Post detail.** Rebuild `PostRow`/`ProjectRow`/`SecretRow`, vote pill (vertical/horizontal, optimistic + rollback — logic exists, restyle), threaded `Comment` (indent line, Reply via `parent_id`, collapse client state, OP badge per §4.11), comment votes (*M-VOTE-1*), Hot sort, right rails with real queries, attachment *indicator* placeholder-free (count only appears when Phase 4 lands data).
- **Phase 4 — Attachments.** Config file; `attachments` bucket + columns (*M-ATTACH-1 shown first*); server magic-byte validation; `sharp` re-encode for secret images (EXIF strip — verified by reading back bytes); `AttachmentPicker`/`AttachmentList`/`ImageTile`/`FileRow` with reserved aspect ratios + lazy loading; NewPost + Secrets composer + detail rendering.
- **Phase 5 — Projects, Secrets, Communities, New post.** Per references; community creation decision (§4.23); NewPost tabs per §4.19 decision; secret image-only attach.
- **Phase 6 — Profile + Notifications.** Profile per reference (edit via existing `ProfileEditor` restyled; programme/level per §4.22). Notifications: *M-NOTIF-1* + event generation, `NotificationItem`, mark-all-read, unread dot.
- **Phase 7 — Auth.** Signup (username lowercase rule, index unique, phone E.164 +233 default), Verify (6-box OTP, resend timer, change number), Sign in (username-or-index, generic error, rate-limited), Forgot password via phone code. OTP provider interface + dev provider; real provider switch is a credentials decision (§4.4). *M-AUTH-1 shown before applying.*
- **Phase 8 — Remaining screens.** Community detail, Collab board, Moderation, Report flow, Settings (incl. add-phone prompt for legacy users), Search (if approved), Error/empty states — same tokens/components, current behaviour preserved.
- **Phase 9 — Polish.** Responsive pass 390px/1280px (+768/1024 breakpoints), accessibility pass (44px targets, focus rings, aria-pressed/labels, keyboard flows, contrast ≥4.5:1 — note `#85858c` on `#121214` is ~5.9:1 ✅, `#a1a1a6` body on canvas ~7.6:1 ✅), performance pass (bundle size, image compression/lazy, pagination, skeletons).

## 6. Migrations register (none applied in Phase 0 — each shown before its phase)

| ID | Change | Phase |
|---|---|---|
| M-VOTE-1 | `votes.target_type` += `comment`; `comments.score` int | 3 |
| M-ATTACH-1 | `posts.attachments`, `secrets.attachments` (JSON arrays); `attachments` bucket | 4 |
| M-NOTIF-1 | `notifications` table (+ collab-request type, `saves` table only if approved) | 6 |
| M-AUTH-1 | `users.phone` unique, `users.phone_verified`; unique index `student_id`; lowercase username normalization; `otp_codes` + `rate_limits` tables | 7 |
| M-PROFILE-1 | optional `programme`, `level` columns | 6 (only if approved) |

## 7. Open decisions for you

1. OTP/SMS provider for phone verification — which, and do you have credentials? (Phase 7 can't go live without one; dev stub works meanwhile.)
2. Existing usernames: lowercase-normalize `Kingenious → kingenious`? (recommend yes)
3. Existing users without phone: grandfather + prompt to add later in Settings? (recommend yes)
4. OP badge on secret replies: suppress (recommend) or show?
5. NewPost "Link" tab: drop, or add `link_url` post type?
6. Header search: omit until Phase 8 (recommend), or pull a minimal search earlier?
7. Save/bookmark + Save draft: build, or omit from UI? (recommend omit both for now)
8. "Message" button on profiles / "I can help" on posts: omit until DMs/collab-requests exist, or build collab requests into notifications (Phase 6)?
9. Create-community in-app: build in Phase 5 (recommend yes) or hide the button?
10. Avatar photo uploads: keep (photo wins, hash-letter fallback) or remove for letter-only?

---

*End of Phase 0. Say `next` to start Phase 2 (tokens/fonts/components/AppShell).* 
