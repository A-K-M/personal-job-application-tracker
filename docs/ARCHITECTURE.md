# Architecture

How the Personal Job Application Tracker is structured and why. Expands the
[design doc](superpowers/specs/2026-06-20-job-application-tracker-design.md) for
contributors.

## Overview

Two independent applications in one repository:

- **`web/`** — Vite + React single-page app. Renders all UI, talks to the
  backend over HTTP via axios.
- **`server/`** — Express REST API backed by Prisma + SQLite. Owns all data and
  validation.

They run as separate dev servers. The frontend never touches the database
directly; everything goes through the `/api` HTTP boundary.

```
Browser ──HTTP/JSON──> Express API ──Prisma──> SQLite
  (web/)                 (server/)              (file)
```

## Repository layout

npm workspaces monorepo. Root `package.json` defines the two workspaces and
convenience scripts (`dev`, `test`) that drive both.

```
job-application-tracker/
  package.json            # workspaces + root scripts
  server/                 # backend
  web/                    # frontend
  docs/                   # documentation
```

## Backend (`server/`)

```
server/
  prisma/
    schema.prisma         # JobApplication model + datasource
    seed.ts               # ~8–12 sample applications
  src/
    app.ts                # builds + exports the express app (no listen)
    server.ts             # imports app, calls listen — entrypoint
    routes/
      applications.ts     # CRUD + list query handling
      dashboard.ts        # summary aggregation
      actionCenter.ts     # urgency-ordered action groups
    lib/
      enums.ts            # allowed values for status/workType/employmentType
      validation.ts       # Zod schemas (create/update)
      followup.ts         # pure follow-up status function
  test/                   # Vitest unit + integration tests
```

### Key conventions

- **App vs. server split.** `app.ts` exports a configured Express app without
  calling `listen()`. `server.ts` imports it and starts listening. Tests import
  `app.ts` directly and exercise routes in-process — no network, no port.
- **Enums as validated strings.** SQLite + Prisma has no native enum support.
  Status, work type, and employment type are stored as `String`. `lib/enums.ts`
  is the single source of allowed values; Zod validates against it, and the
  frontend imports the same lists for dropdowns. (Frontend keeps its own copy /
  shared module — see Shared values below.)
- **Validation at the edge.** Every write request body is parsed by a Zod schema
  in `lib/validation.ts`. Invalid input returns HTTP 400 with per-field errors;
  handlers only ever see valid data.
- **Atomic application history.** Application creates and updates write their
  corresponding activity events in the same Prisma transaction, so requests
  cannot leave an application changed without its timeline event.
- **Pure follow-up logic.** `lib/followup.ts` exposes a pure function
  `followUpStatus(followUpDate, today)` returning
  `'none' | 'upcoming' | 'today' | 'overdue'`. No I/O, trivially unit-tested,
  reused by the dashboard.

## Frontend (`web/`)

```
web/
  src/
    pages/
      DashboardPage.tsx
      ApplicationsListPage.tsx
      ApplicationNewPage.tsx
      ApplicationDetailPage.tsx
      ApplicationEditPage.tsx
    components/
      ApplicationForm.tsx   # shared by new + edit
      ...                   # cards, badges, empty/loading/error states
    api/
      client.ts             # axios instance + typed API calls
    lib/                    # enums, formatting, follow-up display helpers
  test/                     # Vitest + React Testing Library
```

### Key conventions

- **Routing.** React Router with five routes mapped to the pages above;
  `/dashboard` is the default.
- **Shared form.** `ApplicationForm` handles both create and edit. Edit passes
  initial values; create starts empty. One form, two callers.
- **One API client.** All HTTP goes through `api/client.ts`. Components call
  named functions (`listApplications`, `getApplication`, …), not raw axios.
- **Server-authoritative validation.** The form does lightweight required-field
  checks for fast feedback, but the backend is the source of truth. On submit,
  server field errors are mapped back onto form fields.
- **UX states.** Every data view handles empty, loading, and error explicitly.

## Request flow (example: create application)

1. User submits `ApplicationForm` on `/applications/new`.
2. Client-side required checks pass; `api/client.ts` POSTs to
   `/api/applications`.
3. Express route parses the body with the Zod create schema.
   - Invalid → 400 with field errors → form displays them.
   - Valid → Prisma `create` → 201 with the new record.
4. Frontend redirects to the detail page for the created application.

## Data flow for follow-ups

- Each application may have a `followUpDate`.
- `followUpStatus()` derives state by comparing date-only values in server local
  time.
- The dashboard endpoint buckets applications into due-today / overdue /
  upcoming for the reminders sections.

## Shared values

The enum value lists (statuses, work types, employment types) must stay
identical across backend validation and frontend dropdowns. Backend owns the
canonical list in `server/src/lib/enums.ts`; the frontend mirrors it in
`web/src/lib/`. Keep the two in sync when adding values.

## Testing strategy

- **Backend (primary, TDD):**
  - Unit: `followup.ts`, Zod schemas.
  - Integration: each endpoint against the exported Express app using a
    dedicated test SQLite database — CRUD, validation 400s, search/filter/sort,
    dashboard counts.
- **Frontend (light):** form validation behavior and follow-up badge rendering
  via React Testing Library.

See [the design doc](superpowers/specs/2026-06-20-job-application-tracker-design.md)
for the day-by-day build plan.
