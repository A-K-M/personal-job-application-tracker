# Data Model

The data model for the Personal Job Application Tracker. Derived from MVP spec
§8 and §10.

## JobApplication

The single entity in the MVP. One row per job application.

| Field            | Type      | Required | Notes                                            |
| ---------------- | --------- | -------- | ------------------------------------------------ |
| `id`             | string    | auto     | Primary key (cuid).                              |
| `companyName`    | string    | **yes**  | Cannot be empty.                                 |
| `jobTitle`       | string    | **yes**  | Cannot be empty.                                 |
| `jobUrl`         | string    | no       | Must be a valid URL if provided.                |
| `location`       | string    | no       | Free text (e.g. "Berlin", "Remote — EU").       |
| `workType`       | string    | no       | One of the Work Type values below.              |
| `employmentType` | string    | no       | One of the Employment Type values below.        |
| `salaryMin`      | number    | no       | Integer. Must be ≤ `salaryMax` when both set.   |
| `salaryMax`      | number    | no       | Integer. Must be ≥ `salaryMin` when both set.   |
| `currency`       | string    | no       | Currency code (e.g. "USD", "EUR", "MMK").       |
| `status`         | string    | **yes**  | One of the Status values below.                 |
| `appliedDate`    | datetime  | no       | Date the application was submitted.             |
| `followUpDate`   | datetime  | no       | Drives follow-up status logic.                  |
| `contactName`    | string    | no       | Recruiter / contact name.                       |
| `contactEmail`   | string    | no       | Must be a valid email if provided.              |
| `contactPhone`   | string    | no       | Free text.                                      |
| `contactLinkedIn`| string    | no       | LinkedIn URL.                                   |
| `notes`          | string    | no       | Free-text notes.                                |
| `createdAt`      | datetime  | auto     | Set on insert.                                  |
| `updatedAt`      | datetime  | auto     | Updated on every change.                        |

### Storage notes

- Stored in SQLite via Prisma.
- `salaryMin` / `salaryMax` stored as integers.
- `appliedDate` / `followUpDate` / `createdAt` / `updatedAt` stored as DateTime
  (ISO). Follow-up logic compares **date-only** in server local time.
- Enum-like fields (`status`, `workType`, `employmentType`) stored as strings —
  SQLite + Prisma has no native enums. Allowed values enforced by Zod, not the
  database.

## Enumerations

These are not database enums; they are validated string values. Canonical list
lives in `server/src/lib/enums.ts`, mirrored in the frontend for dropdowns.

### Status

The hiring pipeline. Required on every application.

| Value                 | Label               |
| --------------------- | ------------------- |
| `SAVED`               | Saved               |
| `APPLIED`             | Applied             |
| `RECRUITER_CONTACTED` | Recruiter Contacted |
| `RECRUITER_CALL`      | Recruiter Call      |
| `TECHNICAL_INTERVIEW` | Technical Interview |
| `FINAL_INTERVIEW`     | Final Interview     |
| `OFFER`               | Offer               |
| `REJECTED`            | Rejected            |
| `WITHDRAWN`           | Withdrawn           |
| `GHOSTED`             | Ghosted             |

Typical progression (not enforced — status is freely settable):

```
SAVED → APPLIED → RECRUITER_CONTACTED → RECRUITER_CALL →
TECHNICAL_INTERVIEW → FINAL_INTERVIEW → OFFER
```

### Work Type

| Value    | Label  |
| -------- | ------ |
| `ONSITE` | Onsite |
| `HYBRID` | Hybrid |
| `REMOTE` | Remote |

### Employment Type

| Value        | Label      |
| ------------ | ---------- |
| `FULL_TIME`  | Full-time  |
| `PART_TIME`  | Part-time  |
| `CONTRACT`   | Contract   |
| `INTERNSHIP` | Internship |
| `FREELANCE`  | Freelance  |

## Follow-up status

Derived (not stored). Computed from `followUpDate` versus today by the pure
function `followUpStatus(followUpDate, today)` in `server/src/lib/followup.ts`.
Comparison is date-only in server local time.

| Result     | Condition                                  |
| ---------- | ------------------------------------------ |
| `none`     | No `followUpDate` set.                      |
| `upcoming` | `followUpDate` is after today.             |
| `today`    | `followUpDate` is today.                    |
| `overdue`  | `followUpDate` is before today.            |

The dashboard groups applications into **Due Today**, **Overdue**, and
**Upcoming** using these results.

## Validation rules

Enforced by Zod on create and update (MVP spec §10).

**Required:**
- `companyName` — non-empty.
- `jobTitle` — non-empty.
- `status` — must be a valid Status value.

**Conditional:**
- `salaryMin` ≤ `salaryMax` when both are provided.
- `jobUrl` — valid URL when provided.
- `contactEmail` — valid email when provided.
- `workType` / `employmentType` / `status` — must match an allowed value when
  provided.

**Optional (no constraint beyond type):**
- `location`, `currency`, `appliedDate`, `followUpDate`, `contactName`,
  `contactPhone`, `contactLinkedIn`, `notes`.

Validation failures return HTTP 400 with per-field error messages. See
[API.md](API.md).

## ApplicationActivity

Append-only history for an application. It records its application id, event
type, display summary, optional JSON metadata, and creation timestamp.
