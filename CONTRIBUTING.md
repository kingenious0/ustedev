# Contributing to UsteDev

UsteDev is built by AAMUSTED student developers, for AAMUSTED student developers. Beginner PRs welcome — small, focused changes merge fastest.

## Ground rules

1. **Read `README.md` first** — especially the architecture notes. The browser never talks to Appwrite directly; everything goes through `src/server/`.
2. **Respect the design system** (see README): locked colours in `tailwind.config.ts`, zero border-radius, no shadows/gradients, no generic UI libraries (no shadcn/MUI/Chakra/Bootstrap). Raw Tailwind only.
3. **Protect anonymity.** Never expose `author_id` (secrets/anonymous comments) or `student_id` to non-admin clients. If your change touches `src/server/serialize.ts` or any API response, test with the Network tab open.
4. **Never commit secrets.** `.env.local` is git-ignored — keep it that way. If you think you committed a key, rotate it immediately and tell a maintainer.

## Setup

```bash
git clone https://github.com/kingenious0/ustedev.git
cd ustedev
npm install
cp .env.example .env.local   # fill in your own Appwrite project values
npm run seed                 # optional demo communities/content
npm run dev
```

You need your own Appwrite Cloud project (Frankfurt region works) or ask a maintainer for dev access. Schema lives in `appwrite.config.json`; after changing it run `appwrite push table`, then regenerate types with `appwrite generate` (and reapply the `QueryableKeys` patch noted in `src/server/generated/appwrite/types.ts`).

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
