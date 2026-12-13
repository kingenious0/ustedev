<p align="center"><img src="public/brand/logo-wordmark-dark.svg" width="227" alt="UsteDev" /></p>

# UsteDev

**Build. Talk. Team up.**

[![CI](https://github.com/kingenious0/ustedev/actions/workflows/ci.yml/badge.svg)](https://github.com/kingenious0/ustedev/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Campus-only developer community for AAMUSTED (Kumasi) — Reddit-style feed mixed with Indie Hackers: projects, discussions, collab board, communities, and anonymous secrets.

Stack: Next.js 15 (App Router) + TypeScript + Tailwind CSS v3, Appwrite Cloud (Frankfurt, TablesDB) as backend, deployed on Vercel.

Live demo: [ustedev.vercel.app](https://ustedev.vercel.app)

**Contributing:** see [CONTRIBUTING.md](CONTRIBUTING.md) · **Conduct:** [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) · **Security:** [SECURITY.md](SECURITY.md) · **License:** [MIT](LICENSE)

## Architecture notes

- **The browser never talks to Appwrite directly.** All data goes through Next.js route handlers (`src/app/api/**`) using the server API key. `src/server/repos.ts` is the only data-access layer; `src/server/services.ts` holds voting/join/follow/moderation logic; `src/server/serialize.ts` strips secrets' `author_id` and `student_id` from anything sent to non-admin clients.
- **Auth is email-free on the surface**: username (lowercase) + index number (10 digits, unique) + password — account works immediately, no verification step. Sign-in accepts username **or** index number + password, with one generic error and rate limiting. Server-side we map username → `<username>@ustedev.internal` synthetic email for Appwrite Auth (`src/server/auth.ts`). Index number is never shown publicly. *(Phone verification + forgot-password-by-phone-code are paused upgrades — see `docs/OVERVIEW.md`.)*
- Schema lives in `appwrite.config.json` (Appwrite CLI skill workflow): edit config → `push table`. Type-safe client in `src/server/generated/` (`appwrite generate`). Note: `types.ts` has a local patch to `QueryableKeys` — reapply after regenerating.
- Tables: `users`, `communities`, `community_members`, `follows`, `posts`, `secrets`, `comments` (polymorphic via `target_type`+`target_id`, threaded via `parent_id`), `votes` (unique triple, incl. comment votes), `reports`, `bans`, `attachments`, `notifications`, `otp_codes`, `rate_limits`, plus `avatars` and `attachments` storage buckets. Attachment limits live in `src/lib/attachment-config.ts`; secret images are re-encoded server-side (EXIF stripped) and all uploads are validated by magic bytes.

## Setup

1. Copy `.env.example` to `.env.local` and fill in values (Appwrite project in `fra` region). Never commit `.env.local`.
2. `npm install`
3. `npm run seed` — creates communities (webdev, ai-ml, hackathon-teams, mobile-dev, game-dev) and demo content. Demo users `kwame`/`ama`/`kojo` are seed profiles without login accounts.
4. First admin: set `FIRST_ADMIN_USERNAME` in `.env.local` before signing up with that username, or promote afterwards by editing the user's `role` to `admin` in the Appwrite console (TablesDB → `users`).
5. `npm run dev` — http://localhost:3000

## Scripts

- `npm run dev` / `npm run build` / `npm run typecheck`
- `npm run seed` — seed communities + demo content (idempotent)
- `node scripts/promote-admin.mjs <username>` — promote a signed-up user to admin
- `node scripts/setup-redesign.mjs` — apply the redesign schema additions (phone columns, attachments/notifications/otp tables + bucket)
- `node scripts/create-tables.mjs` — recreate tables from scratch (destructive; normally use `appwrite push table`)
- `node scripts/create-bucket.mjs` — recreate the `avatars` bucket

## Design system

Dark-only tokens defined once as CSS variables (`src/app/globals.css`) and mapped in `tailwind.config.ts` — components use tokens, never raw hex. Canvas `#0e0e10`, surface `#121214`, accent amber `#f0b43c` (only accent), status badge palette in `src/components/ui.tsx`. Fonts: self-hosted Geist + Geist Mono (`src/fonts/`, `font-display: swap`). Layout: 3-column shell (196/1fr/300, max 1180) with mobile bottom tab bar; post/new-post use 1fr/300 (max 1080); auth is a 50/50 split. Visual references: `design-reference/`. Redesign audit/plan: `docs/redesign-plan.md`.

Out of scope: DMs, mobile app. No password-recovery flow in the MVP (locked-out users ask an admin); phone-OTP recovery is a paused upgrade. Full feature list, upgrade backlog, and system overview: [`docs/OVERVIEW.md`](docs/OVERVIEW.md).

## Deployment (Vercel)

1. Import this repo in Vercel (or run `vercel --prod` locally — framework auto-detected as Next.js).
2. Add environment variables from `.env.example` (Project Settings → Environment Variables): `NEXT_PUBLIC_APPWRITE_*`, `APPWRITE_*`, `APPWRITE_API_KEY`. Never commit these.
3. Optionally set `FIRST_ADMIN_USERNAME` before the first admin signup.

## Contributing

PRs welcome — read [CONTRIBUTING.md](CONTRIBUTING.md) first. Run `npm run typecheck && npm run build` before opening a PR.
