# Security Policy

## Reporting a vulnerability

Please **do not** open a public issue for security problems — especially anything touching Secrets anonymity, authentication, or moderation.

Report privately to the maintainer (`@kingenious0` on GitHub) via a [private vulnerability report](https://github.com/kingenious0/ustedev/security/advisories/new) if available, or a direct message. Include steps to reproduce and affected routes.

We aim to acknowledge reports within a few days. Campus project, honest timelines.

## Handling rules for contributors

- Never commit `.env.local`, API keys, session secrets, or student IDs.
- The Appwrite API key is server-only (`APPWRITE_API_KEY`). Browser code must never import `src/server/**`.
- `student_id` and secret `author_id` must never be serialized to non-admin clients (see `src/server/serialize.ts`).
- All authorization (bans, admin, ownership) is enforced in route handlers/services, never only in the UI.
