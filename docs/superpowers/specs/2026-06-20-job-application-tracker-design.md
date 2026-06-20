# Personal Job Application Tracker — Design

Date: 2026-06-20
Status: Approved (brainstorm)

Derived from `job-application-tracker-mvp.md`. This document records the
architecture and decisions locked during brainstorming. The original MVP spec
remains the source of truth for feature scope, fields, enums, endpoints, and the
Definition of Done.

## Decisions

- **Architecture:** Two servers — Vite React frontend + Express/Prisma/SQLite
  backend (spec as-written).
- **Styling:** Tailwind CSS.
- **Seed data:** Yes — Prisma seed with ~8–12 sample applications across
  statuses and follow-up dates.
- **Testing:** Full TDD. Backend primary, frontend light.
- **Delivery:** Build day-by-day per spec §14, review checkpoint after each
  day's deliverables.

## 1. Repo layout

Monorepo, two apps, npm workspaces.

```
job-application-tracker/
  package.json            # workspaces + root scripts (dev runs both)
  docs/superpowers/specs/ # this design doc
  server/                 # Express + Prisma + SQLite + Zod + Vitest
    prisma/schema.prisma
    prisma/seed.ts
    src/app.ts            # express app (exported, no listen — testable)
    src/server.ts         # listen entrypoint
    src/routes/applications.ts
    src/routes/dashboard.ts
    src/lib/validation.ts # Zod schemas
    src/lib/enums.ts      # single source of allowed enum values
    src/lib/followup.ts   # follow-up status calc (pure fn, unit-tested)
    test/
  web/                    # Vite React + Tailwind + React Router + axios
    src/pages/
    src/components/
    src/api/
    src/lib/
    test/
```

## 2. Backend

- Prisma model `JobApplication` per spec §8.1.
- **SQLite has no native Prisma enums** → status / workType / employmentType
  stored as `String`, validated by Zod against allowed values defined in
  `src/lib/enums.ts`. Same module feeds frontend dropdowns.
- Routes per spec §9: `GET /api/dashboard`; full CRUD on `/api/applications`
  and `/api/applications/:id`; query params `search`, `status`, `workType`,
  `employmentType`, `sortBy`.
- Search: case-insensitive `contains` across company, title, location,
  contactName, notes. Filter + sort executed in the query.
- `followup.ts`: pure function `(followUpDate, today) ->
  'none' | 'upcoming' | 'today' | 'overdue'`. Date-only comparison in server
  local time. Unit-tested first.
- Validation per spec §10: company / title / status required; salaryMin ≤
  salaryMax; valid URL / email when present. Zod returns HTTP 400 with field
  errors.
- Dates: `appliedDate` / `followUpDate` stored as DateTime (ISO), compared
  date-only.

## 3. Frontend

- Routes per spec §6: `/dashboard` (default), `/applications`,
  `/applications/new`, `/applications/:id`, `/applications/:id/edit`.
- Shared `ApplicationForm` component for create + edit (pre-filled).
- One `api/client.ts` axios wrapper.
- Backend is source of truth for validation; form does basic required-field
  checks for UX and surfaces server field errors on submit.
- Empty states, loading states, error messages.

## 4. Testing (TDD)

- **Backend (primary):** Vitest. Unit tests for `followup.ts` and Zod schemas.
  Integration tests per endpoint against the exported express app using a test
  SQLite file: CRUD, validation 400s, search/filter/sort, dashboard counts.
  Test-first each day.
- **Frontend (light):** Vitest + React Testing Library on form validation and
  follow-up badge rendering. Kept minimal.

## 5. Day-by-day plan (gated by review)

- **Day 1:** scaffold both apps, Prisma model + migrate + seed, CRUD endpoints
  (TDD), applications list + add pages.
- **Day 2:** detail + edit pages, delete with confirmation, status dropdown,
  validation wired end to end.
- **Day 3:** dashboard endpoint + page, search/filter/sort, follow-up logic +
  dashboard sections.
- **Day 4:** Tailwind polish, empty/loading/error states, README + screenshots.

## Definition of Done

Per spec §15.
