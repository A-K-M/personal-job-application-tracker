# CLAUDE.md

## Project Name
Personal Job Application Tracker

## Purpose

Mandatory instructions for Claude and AI coding assistants working on this repo.

Goals:

- Keep code and documentation synchronized
- Follow the agreed architecture
- Prevent scope drift
- Produce maintainable code
- Prevent over-engineering
- Ensure tests are always executed

---

# 1. Source of Truth Rules

The `/docs` folder is the source of truth.

Code must follow documentation. If code changes:

- Update the affected docs (`API.md`, `DATA-MODEL.md`, `ARCHITECTURE.md`)
- Keep the design doc accurate

Never let code and documentation diverge.

---

# 2. Documentation Reading Rules

Before any task:

1. Read CLAUDE.md
2. Identify task type
3. Read the required docs
4. Understand current architecture
5. Verify scope

## Always Read

- `docs/job-application-tracker-mvp.md` (MVP spec — feature source of truth)
- `docs/superpowers/specs/2026-06-20-job-application-tracker-design.md` (design)
- `docs/ARCHITECTURE.md`

## Backend Tasks

- `docs/API.md`
- `docs/DATA-MODEL.md`

## Frontend Tasks

- `docs/API.md`
- `docs/ARCHITECTURE.md`

## Database Tasks

- `docs/DATA-MODEL.md`

---

# 3. Development Workflow

## Before Coding

1. Read CLAUDE.md and relevant docs
2. Review existing implementation
3. Check running services
4. Verify scope
5. Plan the smallest safe change

## During Coding

1. Follow the architecture
2. Keep changes focused
3. Write tests (test-first — see §8)
4. Avoid unrelated modifications

## After Coding

1. Run tests
2. Run build
3. Update documentation
4. Report changes and test results

---

# 4. Scope Protection Rule

Only implement functionality defined in the MVP spec
(`docs/job-application-tracker-mvp.md`).

Do not implement out-of-scope items:

- Login / register / authentication
- Multi-user support
- Email reminders
- Calendar integration
- AI resume matching, resume upload, cover letter generator
- Chrome extension
- Drag-and-drop Kanban board
- Complex analytics
- File attachments
- Interview question bank, offer comparison

If a requested feature is out of scope:

1. Mention it
2. Explain the impact
3. Wait for approval

---

# 5. Confirmed Tech Stack

| Area        | Decision                          |
| ----------- | --------------------------------- |
| Frontend    | React + Vite                      |
| Routing     | React Router                      |
| Styling     | Tailwind CSS                      |
| HTTP client | axios                             |
| Backend     | Node.js + Express.js              |
| Database    | SQLite (PostgreSQL-ready later)   |
| ORM         | Prisma                            |
| Validation  | Zod                               |
| Testing     | Vitest (+ React Testing Library)  |
| Auth        | None (single user, no login)      |

Do not introduce new frameworks, databases, ORMs, or state-management
libraries without approval.

---

# 6. Architecture Rules

## Backend (`server/`)

- `app.ts` — builds and exports the Express app (no `listen`, so it is testable)
- `server.ts` — imports the app and starts listening
- `routes/` — endpoints only (applications, dashboard)
- `lib/` — `enums.ts` (allowed values), `validation.ts` (Zod schemas),
  `followup.ts` (pure follow-up status function)
- `prisma/` — `schema.prisma` (JobApplication model), `seed.ts`

## Frontend (`web/`)

- `pages/` — page composition (dashboard, list, new, detail, edit)
- `components/` — UI only (incl. shared `ApplicationForm`)
- `api/` — `client.ts` axios wrapper, typed API calls
- `lib/` — shared helpers, enum value lists for dropdowns

Enum value lists must stay in sync between `server/src/lib/enums.ts` and the
frontend mirror.

---

# 7. Coding Standards

## General Rules

- Keep functions small and files focused
- Avoid duplication and magic strings
- Prefer readability over cleverness
- Use meaningful names

## Function Comments

Exported functions get a concise comment. Example:

```js
/**
 * Returns the follow-up status for a date relative to today.
 */
```

Do not write obvious comments.

---

# 8. Testing Rules

Testing is mandatory.

## TDD Workflow (mandatory)

This project is built with **test-driven development**. Every feature and bug
fix follows the red → green → refactor cycle. AI agents MUST follow this:

1. **Red** — Write a failing test that describes the desired behavior. Run it
   and confirm it fails for the expected reason. Do not write implementation
   code first.
2. **Green** — Write the minimum implementation needed to make the test pass.
   Nothing speculative (see §14, Simplicity First).
3. **Refactor** — Clean up while keeping tests green. Re-run tests after.
4. Repeat one behavior at a time. Keep each cycle small.

Rules for AI agents:

- Never write production code without a failing test demanding it.
- Do not weaken, delete, or skip tests to make a suite pass — fix the code.
- Show the failing-test output (red) before showing the passing output (green)
  when reporting work.
- New endpoints, validation rules, and the follow-up logic must have tests
  before they are wired up.
- If a change has no reasonable test, say so and explain why before proceeding.

## Backend

```bash
npm test
```

## Frontend

```bash
npm test
npm run build
```

## If Lint Exists

```bash
npm run lint
```

## Completion Rule

Never mark work complete without running tests.

Required report:

```text
Changes:
- ...

Tests Run:
- ...

Results:
- Passed / Failed

Notes:
- ...
```

If tests cannot run:

```text
Tests could not be run because: [reason]
Next Step: [recommended action]
```

---

# 9. Server & Environment Rules

## Standard Ports

| Service       | Port |
| ------------- | ---- |
| Frontend      | 5173 |
| Backend (API) | 3000 |
| Prisma Studio | 5555 |

Do not change ports without approval.

## Existing Server Check

Before starting a server:

1. Check port usage
2. Reuse the existing service if appropriate
3. Avoid duplicate instances

## Long Running Processes

Treat these as long-running; do not start duplicates:

```bash
npm run dev
npm start
npm run preview
npx prisma studio
```

---

# 10. Database Safety Rules

Never run destructive commands without approval.

Forbidden without confirmation:

```bash
npx prisma migrate reset
npx prisma db push --force-reset
DROP TABLE
DELETE FROM
```

Note: the SQLite dev database and seed data are disposable, but still confirm
before resetting.

## Migration Rules

Before changing the schema:

1. Read `docs/DATA-MODEL.md`
2. Explain the change and its migration impact
3. Run tests afterward

Do not delete migration history.

---

# 11. Documentation Update Rules

Documentation updates are mandatory.

| If this changes | Update                |
| --------------- | --------------------- |
| API             | `docs/API.md`         |
| Database / model| `docs/DATA-MODEL.md`  |
| Architecture    | `docs/ARCHITECTURE.md`|
| Requirements    | `docs/job-application-tracker-mvp.md` |

Always keep code and documentation synchronized.

---

# 12. Security Rules

Always:

- Validate all inputs with Zod
- Use environment variables for configuration
- Return safe error messages (no stack traces in production responses)

Never:

- Commit `.env`
- Log secrets

There is no authentication in the MVP (single-user, local). Do not add auth,
tokens, or password handling without approval (see §4).

---

# 13. Development Process (MCP, Skill, Subagent)

This project intentionally uses, and logs, three Claude Code workflow tools.
Keep `docs/DEVELOPMENT-PROCESS.md` updated with evidence as work proceeds.

- **MCP** — Claude Preview: run the app, drive pages, capture screenshots.
- **Skill** — `superpowers:test-driven-development` (plus `brainstorming`,
  `writing-plans`).
- **Subagent** — `cavecrew-reviewer`: review each day's diff before sign-off.

## SDD — Spec-Driven + Subagent-Driven Development (mandatory)

This project is implemented using SDD, combining two disciplines:

### Spec-Driven Development

- The spec/docs are written and approved **before** implementation.
- Code follows the spec; it never silently diverges. Sources:
  `docs/job-application-tracker-mvp.md`, the design doc, `docs/API.md`,
  `docs/DATA-MODEL.md`, `docs/ARCHITECTURE.md`.
- If implementation reveals a gap or conflict in the spec, **stop**, raise it,
  update the spec, get approval, then code (see §1, §11).
- No feature is built that is not described in a spec (see §4).

### Subagent-Driven Development

- Implementation work is broken into small, independent tasks and executed by
  task-scoped subagents (`superpowers:subagent-driven-development`).
- Each subagent gets a self-contained task with the relevant spec sections and
  a clear acceptance check; it returns a focused result.
- Each task still follows TDD (§8): the subagent writes the failing test first.
- After a task or a day's work, `cavecrew-reviewer` reviews the diff before
  sign-off.

Rules for AI agents:

- Author/confirm the spec before writing code; keep code and spec in sync.
- Scope each subagent task narrowly; do not let tasks overlap or share state.
- The main thread integrates subagent output, runs the full test suite, and
  reports results.

---

# 14. AI Behavioural Rules

## Think Before Coding

Don't assume. Don't hide confusion. Surface tradeoffs.

Before implementing:

State your assumptions explicitly. If uncertain, ask.
If multiple interpretations exist, present them - don't pick silently.
If a simpler approach exists, say so. Push back when warranted.
If something is unclear, stop. Name what's confusing. Ask.

## Simplicity First

Write the minimum code that solves the problem. Nothing speculative.

No features beyond what was asked.
No abstractions for single-use code.
No "flexibility" or "configurability" that wasn't requested.
No error handling for impossible scenarios.
If you write 200 lines and it could be 50, rewrite it.
Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## Surgical Changes

Touch only what you must. Clean up only your own mess.

When editing existing code:

Don't "improve" adjacent code, comments, or formatting.
Don't refactor things that aren't broken.
Match existing style, even if you'd do it differently.
If you notice unrelated dead code, mention it - don't delete it.
When your changes create orphans:

Remove imports/variables/functions that YOUR changes made unused.
Don't remove pre-existing dead code unless asked.
The test: Every changed line should trace directly to the user's request.


Only clean up issues directly created by your changes.

---

# 15. Final Checklist

Before marking work complete:

☐ Read required docs

☐ Verify scope

☐ Implement the smallest safe change

☐ Add/update tests

☐ Run tests

☐ Run build

☐ Update documentation

☐ Report changes

Never skip docs.

Never skip tests.

Never start duplicate servers.

Never implement out-of-scope features without approval.
