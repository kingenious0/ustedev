# UsteDev — agent notes

Before changing any UI, read `docs/UI_STANDARD.md` and follow it.

Stack: Next.js 15 (App Router) + TypeScript + Tailwind v3, Appwrite Cloud (TablesDB + Storage) behind Next.js API routes only, Vercel hosting. See `docs/OVERVIEW.md` for the full system overview, `docs/redesign-plan.md` for the redesign audit, and `design-reference/` for visual specs.

Non-negotiables:
- Browser never queries Appwrite directly; all data via `src/server/` (repos → services → route handlers). Serializers strip secret `author_id` and `student_id` for non-admins.
- No new libraries without asking. No database schema changes without showing the migration first.
- Verify with `npm run typecheck`, `npm run lint`, `npm run build` before committing.
