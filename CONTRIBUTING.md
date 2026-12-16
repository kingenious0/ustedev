# Contributing to UsteDev

UsteDev is built by AAMUSTED student developers, for AAMUSTED student developers. Beginner PRs welcome — small, focused changes merge fastest.

## Ground rules

1. **Read `README.md` first** — especially the architecture notes. The browser never talks to Appwrite directly; everything goes through `src/server/`.
2. **Respect the design system**: read `docs/UI_STANDARD.md` before touching UI. Colours/radii/spacing come from tokens (`src/app/globals.css` variables + `tailwind.config.ts`) — never raw styles. No shadows/gradients (Ted excepted), no generic UI libraries (no shadcn/MUI/Chakra/Bootstrap), no new npm dependencies without maintainer approval. Raw Tailwind only.
3. **Backend is maintainer-owned.** Schema changes, migrations, API routes (`src/server/**`, `src/app/api/**`), env vars, and deployment are handled by the maintainer. If your feature needs a backend change, open an issue describing the API you need — don’t change the schema in a UI PR.
4. **Protect anonymity.** Never expose `author_id` (secrets/anonymous comments) or `student_id` to non-admin clients. If your change touches `src/server/serialize.ts` or any API response, test with the Network tab open.
5. **Never commit secrets.** `.env.local` is git-ignored — keep it that way. If you think you committed a key, rotate it immediately and tell a maintainer.

## Setup

### Option A — UI-only (no keys, no Appwrite project)

```bash
git clone https://github.com/kingenious0/ustedev.git
cd ustedev
npm install
cp .env.example .env.local   # then set the dummy values noted at the top of .env.example
npm run dev                  # open http://localhost:3000/dev/ui
```

`/dev/ui` is a playground of the real components (post rows, secrets, badges, comments, tasks, controls) rendered with fixture data — no database calls. Build and polish UI there. Other routes will error with dummy values; that’s expected. **Never ask for, receive, or commit production keys.**

### Option B — Full-stack (your own Appwrite project)

```bash
cp .env.example .env.local   # fill in YOUR OWN Appwrite project values
npm run seed                 # optional demo communities/content
npm run dev
```

Create a free Appwrite Cloud project (Frankfurt region works), push the schema from `appwrite.config.json` with `appwrite push table`, then regenerate types with `appwrite generate` (and reapply the `QueryableKeys` patch noted in `src/server/generated/appwrite/types.ts`). Schema/API changes still need maintainer coordination (see Ground rules) — propose them in an issue first.

> ⚠️ Vercel **preview deployments currently share the live database env**. Don’t run write flows (posting, voting, deleting) against preview URLs — test writes locally against your own project (Option B); use previews for visual review only.

## Workflow

1. Fork → branch: `feat/your-thing`, `fix/broken-thing`, or `docs/what-changed`.
2. Make the change. Keep PRs small and focused; one concern per PR.
3. Verify before pushing:
   ```bash
   npm run typecheck
   npm run build
   ```
   Then test manually: signup → login → post → vote → comment. If you touched secrets/moderation, verify the anonymity leak checks from the PR template.
4. Open a PR using the template. Describe what changed, why, and attach screenshots for UI work.
5. CI (GitHub Actions) must pass. A maintainer reviews — expect honest, direct feedback.

## Code conventions

- TypeScript everywhere; types come from the generated Appwrite SDK where possible.
- Data access only in `src/server/repos.ts`; business logic in `src/server/services.ts`; components never import Appwrite.
- Server Components by default; `"use client"` only for interactive islands (votes, forms, toggles).
- Sentence case UI copy. No emojis in UI chrome. Uppercase only for structural labels (`PROJECT`, `SHIPPED`).
- Conventional-ish commit messages: `feat: add collab filter`, `fix: vote toggle score`, `docs: update setup steps`.

## Reporting bugs / requesting features

Use the issue templates. For security issues, follow [SECURITY.md](SECURITY.md) — never public issues.

## Code of conduct

By participating you agree to [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md): be honest, not cruel.
