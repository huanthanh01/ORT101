# CLAUDE.md

## Project
Campus Event Hub – A web app for university students and club organizers to publish, discover, and RSVP to campus events. Full spec: `docs/PRD.md`.

## Tech stack
- Frontend: React + Vite + TypeScript (`client/`)
- Backend: Node.js + Express + TypeScript (`server/`)
- Database: Prisma ORM with SQLite locally (`server/prisma/schema.prisma`)
- Validation: `zod`
- Tests: Vitest + Supertest (`server/tests/`)
- Workspace: npm workspaces (`client`, `server`)

## Commands
```bash
npm install                                      # install all workspace dependencies
npm run dev                                      # start server (3000) + client (5173)
npm test                                         # run backend unit + API tests (Vitest)
npm run lint                                     # typecheck + ESLint across workspaces
npm --workspace=server run db:migrate            # apply Prisma migrations (dev)
npm --workspace=server run db:generate           # regenerate Prisma client
```

## Project structure
- `server/src/routes/` – Express routers (one file per resource); validate requests with `zod`
- `server/src/services/` – business logic & Prisma calls (no Express `req`/`res` objects here)
- `server/src/lib/` – shared infrastructure (Prisma client singleton)
- `server/src/app.ts` – Express app wiring, CORS, JSON parser, central error handler
- `server/src/index.ts` – HTTP server entrypoint
- `server/prisma/` – `schema.prisma` and migrations
- `server/tests/` – Vitest + Supertest API tests
- `client/src/pages/` – top-level page components
- `client/src/components/` – reusable UI components
- `client/src/api/` – typed HTTP client functions
- `client/src/types/` – shared frontend TypeScript types
- `docs/` – `problem-statement.md`, `PRD.md`, and project notes

## Conventions
- TypeScript `strict: true`; no `any` unless justified in a comment.
- Validate every `POST` and `PUT` request body with `zod` in the route handler.
- Return all API errors as `{ "error": "<message>" }` with the proper HTTP status (`400`, `401`, `403`, `404`, `409`, `500`).
- Use `kebab-case` for non-component files (`event-service.ts`) and `PascalCase` for React components (`EventForm.tsx`).
- Keep client API calls pointing to `/api/...` (proxied to `http://localhost:3000` by Vite in dev).
- Never return `passwordHash` or secrets in API responses; enforce authentication (`requireAuth`) in routes and ownership checks in services before mutating records.
- Keep `fileParallelism: false` in `server/vitest.config.ts` whenever multiple integration test files share the local SQLite database.

## Workflow rules for the agent
- For any change touching more than one file: **propose a plan and file list first** and wait for approval.
- Only implement what is asked. List extra ideas or suggestions separately.
- Write or update tests with every feature; run `npm test` and `npm run lint` before reporting done.
- Never commit directly to `main`; always work on a feature branch; never run `git push --force`.
- Never read, print, or commit `.env` files or real secrets.
- If a requirement is unclear in `docs/PRD.md`, ask instead of guessing.
