# Ustedev

[![CI](https://github.com/kingenious0/ustedev/actions/workflows/ci.yml/badge.svg)](https://github.com/kingenious0/ustedev/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Campus-only developer community for AAMUSTED (Kumasi) — Reddit-style feed mixed with Indie Hackers: projects, discussions, collab board, communities, and anonymous secrets.

Stack: Next.js 15 (App Router) + TypeScript + Tailwind CSS v3, Appwrite Cloud (Frankfurt, TablesDB) as backend, deployed on Vercel.

Live demo: _coming soon — see Vercel deployment once `vercel --prod` completes._

**Contributing:** see [CONTRIBUTING.md](CONTRIBUTING.md) · **Conduct:** [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) · **Security:** [SECURITY.md](SECURITY.md) · **License:** [MIT](LICENSE)

## Architecture notes

- **The browser never talks to Appwrite directly.** All data goes through Next.js route handlers (`src/app/api/**`) using the server API key. `src/server/repos.ts` is the only data-access layer; `src/server/services.ts` holds voting/join/follow/moderation logic; `src/server/serialize.ts` strips secrets' `author_id` and `student_id` from anything sent to non-admin clients.
- **Auth is email-free on the surface**: users pick username + student ID + password. Server-side we map username → `<username>@ustedev.internal` synthetic email for Appwrite Auth (`src/server/auth.ts`). Student ID is stored in the `users` table, format-validated server-side, never shown publicly.
- Schema lives in `appwrite.config.json` (Appwrite CLI skill workflow): edit config → `push table`. Type-safe client in `src/server/generated/` (`appwrite generate`). Note: `types.ts` has a local patch to `QueryableKeys` — reapply after regenerating.
- Tables: `users`, `communities`, `community_members`, `follows`, `posts`, `secrets`, `comments` (polymorphic via `target_type`+`target_id`), `votes` (unique triple), `reports`, `bans`, plus `avatars` storage bucket.

## Setup

1. Copy `.env.example` to `.env.local` and fill in values (Appwrite project in `fra` region). Never commit `.env.local`.
2. `npm install`
3. `npm run seed` — creates communities (webdev, ai-ml, hackathon-teams, mobile-dev, game-dev) and demo content. Demo users `kwame`/`ama`/`kojo` are seed profiles without login accounts.
4. First admin: set `FIRST_ADMIN_USERNAME` in `.env.local` before signing up with that username, or promote afterwards by editing the user's `role` to `admin` in the Appwrite console (TablesDB → `users`).
5. `npm run dev` — http://localhost:3000

## Scripts

- `npm run dev` / `npm run build` / `npm run typecheck`
- `npm run seed` — seed communities + demo content (idempotent)
- `node scripts/create-tables.mjs` — recreate tables from scratch (destructive; normally use `appwrite push table`)
- `node scripts/create-bucket.mjs` — recreate the `avatars` bucket

## Design system

Locked tokens from the Stitch reference exports: canvas `#0c0c0d`, hairlines `#1f1f21`/`#18181a`, accent `#e8b44a`, danger `#c86a5a`, zero border-radius, system-ui body 13px, monospace labels 10–11px, fixed SVG grain overlay at 3.5%. See `tailwind.config.ts`.

Out of scope in v1: DMs, search, notifications, settings page, password reset (no email exists), mobile app.

## Deployment (Vercel)

1. Import this repo in Vercel (or run `vercel --prod` locally — framework auto-detected as Next.js).
2. Add environment variables from `.env.example` (Project Settings → Environment Variables): `NEXT_PUBLIC_APPWRITE_*`, `APPWRITE_*`, `APPWRITE_API_KEY`. Never commit these.
3. Optionally set `FIRST_ADMIN_USERNAME` before the first admin signup.

## Contributing

PRs welcome — read [CONTRIBUTING.md](CONTRIBUTING.md) first. Run `npm run typecheck && npm run build` before opening a PR.
