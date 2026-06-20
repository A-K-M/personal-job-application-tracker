# Personal Job Application Tracker

A full-stack web app for managing a job search in one place. Add job
applications, track their status through the hiring pipeline, store recruiter
contacts, record follow-up dates, write notes, and view a dashboard summary of
progress.

Built as a focused 3–4 day MVP — single user, no authentication.

## Features

- **Application CRUD** — add, view, edit, and delete job applications.
- **Status tracking** — ten-stage pipeline from Saved through Offer / Rejected.
- **Recruiter / contact details** — name, email, phone, LinkedIn per application.
- **Follow-up tracking** — per-application follow-up date with computed status
  (upcoming / due today / overdue).
- **Search, filter, sort** — across company, title, location, recruiter, notes;
  filter by status / work type / employment type; multiple sort orders.
- **Dashboard** — summary cards, status counts, recent applications, and
  follow-up reminders (due today, overdue, upcoming).
- **Notes** — free-text notes per application.

See [docs/job-application-tracker-mvp.md](docs/job-application-tracker-mvp.md)
for the full MVP spec and [the design doc](docs/superpowers/specs/2026-06-20-job-application-tracker-design.md)
for architecture decisions.

## Tech Stack

**Frontend**
- React + Vite
- React Router
- Tailwind CSS
- axios

**Backend**
- Node.js + Express
- Prisma ORM
- SQLite (local) — PostgreSQL-ready for later deployment
- Zod (validation)

**Testing**
- Vitest (backend + frontend)
- React Testing Library (frontend)

## Project Structure

```
job-application-tracker/
  server/                 # Express + Prisma + SQLite + Zod API
    prisma/schema.prisma  # JobApplication model
    prisma/seed.ts        # sample data
    src/app.ts            # express app (exported, no listen)
    src/server.ts         # listen entrypoint
    src/routes/           # applications, dashboard
    src/lib/              # enums, validation, follow-up logic
    test/
  web/                    # Vite React frontend
    src/pages/            # dashboard, list, new, detail, edit
    src/components/        # shared UI (ApplicationForm, etc.)
    src/api/              # axios client
    src/lib/
    test/
  docs/                   # spec, design, architecture, data model, API
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for details.

## Getting Started

> Setup commands are finalized after the project is scaffolded (Day 1). The
> intended workflow:

### Prerequisites
- Node.js 18+
- npm

### Install
```bash
npm install        # installs both workspaces from repo root
```

### Database
```bash
cd server
npx prisma migrate dev    # create SQLite DB + tables
npx prisma db seed        # load sample applications
```

### Run (dev)
```bash
npm run dev        # from repo root — runs API + web together
```

- Web: http://localhost:5173
- API: http://localhost:3000/api

### Test
```bash
npm test           # runs backend + frontend test suites
```

## API

REST API under `/api`. See [docs/API.md](docs/API.md) for the full reference.

| Method | Path                    | Purpose                  |
| ------ | ----------------------- | ------------------------ |
| GET    | `/api/dashboard`        | Summary stats + reminders |
| GET    | `/api/applications`     | List (search/filter/sort) |
| GET    | `/api/applications/:id` | Get one                  |
| POST   | `/api/applications`     | Create                   |
| PUT    | `/api/applications/:id` | Update                   |
| DELETE | `/api/applications/:id` | Delete                   |

## Status

In development. Built day-by-day per the
[design doc](docs/superpowers/specs/2026-06-20-job-application-tracker-design.md):

- [ ] Day 1 — scaffold, model, CRUD API, list + add pages
- [ ] Day 2 — detail + edit + delete, status, validation
- [ ] Day 3 — dashboard, search/filter, follow-up logic
- [ ] Day 4 — polish, empty/loading/error states, screenshots

## License

Personal portfolio project.
