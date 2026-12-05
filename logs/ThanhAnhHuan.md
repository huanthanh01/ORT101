# AI Engineering Log – ThanhAnhHuan

> Individual. File: `logs/ThanhAnhHuan.md` in the team repo. At least **one entry per week** from Session 3.
> The goal is to show that you **directed, checked and understood** the agent's work. Short and honest beats long and polished.

## Entries

### 2026-12-05 – US-03 (User registration & login) & US-04 (Ownership authorization)
- **Goal:** Implement user registration/login (US-03) and ownership authorization on event edits/deletes (US-04) on top of the M1 `lab2` codebase using the Plan → Build → Verify workflow.
- **Key prompt(s):**
  - *"Inspect `lab2` on GitHub, check what stories in `docs/PRD.md` are still undone, propose a step-by-step plan for US-03 following `CLAUDE.md` before editing code, then build in small commits and verify."*
- **What the agent did:**
  - Inspected `lab2` and identified that US-01 and US-02 were already scaffolded, so scoped Lab 3 to US-03 (`feat/us-03-auth`) and US-04 (`feat/us-04-ownership`).
  - Added `.github/pull_request_template.md` on `lab3`, Prisma `User` model + `Event.createdById` relation with migrations, bcrypt + JWT auth endpoints (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`), ownership checks (`403 Forbidden`), React auth/ownership UI, and Vitest + Supertest integration tests.
- **What I checked:**
  - Reviewed the step-by-step plan before approving edits.
  - Verified `npm test` (12/12 passing across `auth.test.ts` and `events.test.ts`), `npm run lint` (TypeScript strict + ESLint), and `npm run build` (server + Vite client).
  - Checked `git diff` at each small commit to confirm passwords are never returned in API responses and only event owners see Edit/Delete buttons.
- **What was wrong / what I changed:**
  - Initially planned to work on US-02 from the Lab 3 prompt example, but checking the existing `lab2` code revealed US-02 was already implemented — switched scope to US-03 and US-04 to avoid duplicate work.
  - Added `server/vitest.config.ts` with `fileParallelism: false` so `auth.test.ts` and `events.test.ts` do not race on the shared SQLite `dev.db` file when both clean up `User` rows.
- **What I learned:** Always inspect the actual repository state before starting a plan, and disable test file parallelism when multiple integration test files share a single SQLite database.

---

## Final reflection (Session 10, ~1 page)
*(To be completed in Session 10)*
1. How did your way of working with the agent change from Session 1 to Session 9?
2. One situation where the agent saved you a lot of time, and one where it cost you time.
3. Which parts of the product can you explain line by line? Which parts can't you, and why?
4. Your personal rules for using coding agents from now on (3–5 rules).
