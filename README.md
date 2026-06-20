<div align="center">

# 💼 Personal Job Application Tracker

### Your whole job hunt, in one slick dark-mode dashboard. ✨

Track every application, recruiter, interview stage, salary range, and follow-up
— so nothing slips through the cracks.

<br>

![React](https://img.shields.io/badge/React-20232a?style=for-the-badge&logo=react&logoColor=61dafb)
![Vite](https://img.shields.io/badge/Vite-646cff?style=for-the-badge&logo=vite&logoColor=ffd62e)
![Tailwind](https://img.shields.io/badge/Tailwind-0b1120?style=for-the-badge&logo=tailwindcss&logoColor=38bdf8)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2d3748?style=for-the-badge&logo=prisma&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003b57?style=for-the-badge&logo=sqlite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?style=for-the-badge&logo=typescript&logoColor=white)

![Tests](https://img.shields.io/badge/tests-38_passing-22c55e?style=flat-square)
![Status](https://img.shields.io/badge/status-stable-4f8ef7?style=flat-square)
![Coverage](https://img.shields.io/badge/typed-end--to--end-a78bfa?style=flat-square)

</div>

---

## 🌃 The vibe

A **dark glass-morphism** UI — neon-blue & cyan accents, frosted cards, gradient
brand, pulsing "due today" dots. Single user, no login, zero friction.

```
┌──────────────────────────────────────────────────────────┐
│  Job Tracker   Dashboard  Applications        + Add App    │
├──────────────────────────────────────────────────────────┤
│  ▓ TOTAL 10   ▓ APPLIED 1   ▓ INTERVIEWING 2              │
│  ▓ OFFERS 1   ▓ FOLLOW-UPS 4   ▓ OVERDUE 1  ← glows pink  │
│                                                            │
│  ● Due Today   │   Overdue   │   Upcoming                  │
└──────────────────────────────────────────────────────────┘
```

---

## 🚀 Features

| | |
|---|---|
| 📝 **Full CRUD** | Add, view, edit, delete applications |
| 🎯 **Status pipeline** | 10 stages — Saved → Applied → Interviews → Offer / Rejected |
| 🧑‍💼 **Recruiter contacts** | Name, email, phone, LinkedIn per application |
| ⏰ **Follow-up tracking** | Auto-classified: upcoming · due today · overdue |
| 🔎 **Search · filter · sort** | By company, title, location, recruiter, notes, status, type |
| 📊 **Dashboard** | Summary cards, follow-up reminders, recent applications |
| 🗒️ **Notes** | Free-text scratchpad per application |

📚 Deep dives: [product spec](docs/job-application-tracker-mvp.md) ·
[design](docs/superpowers/specs/2026-06-20-job-application-tracker-design.md) ·
[architecture](docs/ARCHITECTURE.md) · [data model](docs/DATA-MODEL.md) ·
[API](docs/API.md)

---

## 🛠️ Tech Stack

**Frontend** ⚛️ React + Vite · 🧭 React Router · 🎨 Tailwind CSS · 📡 axios
**Backend** 🟢 Node + Express · 🔼 Prisma ORM · 🗄️ SQLite (Postgres-ready) · ✅ Zod
**Testing** 🧪 Vitest · 🐙 React Testing Library

---

## ⚡ Quick Start

```bash
# 1. install everything (both workspaces)
npm install

# 2. set up the database + sample data
cd server && npx prisma migrate dev && npx prisma db seed && cd ..

# 3. launch API + web together 🚀
npm run dev
```

| | |
|---|---|
| 🌐 Web | http://localhost:5173 |
| 🔌 API | http://localhost:3000/api |

> 🔑 No API keys needed — runs fully offline on SQLite.

```bash
npm test     # 🧪 run the full test suite (38 tests)
```

---

## 🧱 Project Structure

```
job-application-tracker/
├── server/                  # 🟢 Express + Prisma + SQLite + Zod API
│   ├── prisma/
│   │   ├── schema.prisma     # JobApplication model
│   │   └── seed.ts           # sample data
│   ├── src/
│   │   ├── app.ts            # express app (exported, no listen → testable)
│   │   ├── server.ts         # listen entrypoint
│   │   ├── routes/           # applications, dashboard
│   │   └── lib/              # enums, validation, follow-up logic
│   └── test/
├── web/                     # ⚛️ Vite + React + Tailwind frontend
│   ├── src/
│   │   ├── pages/            # dashboard, list, new, detail, edit
│   │   ├── components/       # ApplicationForm, badges, …
│   │   ├── api/              # axios client
│   │   └── lib/
│   └── test/
└── docs/                    # 📚 spec, design, architecture, data model, API
```

---

## 🔌 API

REST under `/api` — full reference in [docs/API.md](docs/API.md).

| Method | Path | Purpose |
| --- | --- | --- |
| 🟦 GET | `/api/dashboard` | Summary stats + reminders |
| 🟦 GET | `/api/applications` | List (search / filter / sort) |
| 🟦 GET | `/api/applications/:id` | Get one |
| 🟩 POST | `/api/applications` | Create |
| 🟧 PUT | `/api/applications/:id` | Update |
| 🟥 DELETE | `/api/applications/:id` | Delete |

---

## 🧠 Engineering

- **Test-driven** — backend logic and API covered by unit + integration tests
  (Vitest + Supertest); validation and follow-up rules are timezone-safe.
- **Typed end-to-end** — TypeScript across client and server, Zod-validated
  request bodies, Prisma-typed data access.
- **Clean boundaries** — the Express app is exported separately from its
  listener so it's testable in-process; pure logic (follow-up status, queries)
  is isolated and unit-tested.
- **Consistent UX** — every view handles loading, empty, and error states.

---

<div align="center">

Built and maintained by [A-K-M](https://github.com/A-K-M).

</div>
