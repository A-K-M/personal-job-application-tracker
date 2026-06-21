# API Reference

REST API for the Personal Job Application Tracker. Derived from MVP spec §9–§10.

- Base URL (dev): `http://localhost:3000/api`
- Content type: `application/json` for requests and responses.
- Single user, no authentication in the MVP.

## Conventions

### Application object

Returned by all application endpoints. See
[DATA-MODEL.md](DATA-MODEL.md) for field details.

```json
{
  "id": "clx123abc",
  "companyName": "Acme Corp",
  "jobTitle": "Full Stack Developer",
  "jobUrl": "https://acme.example/jobs/42",
  "location": "Remote — EU",
  "workType": "REMOTE",
  "employmentType": "FULL_TIME",
  "salaryMin": 60000,
  "salaryMax": 80000,
  "currency": "EUR",
  "status": "APPLIED",
  "appliedDate": "2026-06-10T00:00:00.000Z",
  "followUpDate": "2026-06-20T00:00:00.000Z",
  "contactName": "Jane Recruiter",
  "contactEmail": "jane@acme.example",
  "contactPhone": "+49 30 1234567",
  "contactLinkedIn": "https://linkedin.com/in/jane",
  "notes": "Three interview stages mentioned.",
  "jobDescription": "Full job description text...",
  "fitScore": 82,
  "analysis": {
    "score": 82,
    "summary": "Strong backend fit with one infrastructure gap.",
    "strengths": ["TypeScript experience"],
    "gaps": ["No Kubernetes evidence"],
    "redFlags": [],
    "nextSteps": ["Prepare a distributed-systems example"]
  },
  "analysisModel": "gpt-5.4-mini",
  "analyzedAt": "2026-06-20T09:00:00.000Z",
  "followUpStatus": "today",
  "createdAt": "2026-06-10T09:00:00.000Z",
  "updatedAt": "2026-06-12T11:30:00.000Z"
}
```

`followUpStatus` is a derived, read-only field (`none` / `upcoming` / `today` /
`overdue`) — see [DATA-MODEL.md](DATA-MODEL.md#follow-up-status). It is not
accepted in request bodies.

### Errors

Validation failures return HTTP 400 with field-level messages:

```json
{
  "error": "Validation failed",
  "fields": {
    "companyName": "Company name is required",
    "salaryMin": "Salary minimum cannot be greater than salary maximum"
  }
}
```

Missing resources return HTTP 404:

```json
{ "error": "Application not found" }
```

| Status | Meaning                                  |
| ------ | ---------------------------------------- |
| 200    | OK (get / list / update)                 |
| 201    | Created                                  |
| 204    | No Content (delete)                      |
| 400    | Validation error                         |
| 404    | Resource not found                       |
| 500    | Unexpected server error                  |

---

## Dashboard

### GET `/api/dashboard`

Summary statistics and follow-up reminders.

**Response 200**

```json
{
  "totals": {
    "total": 24,
    "byStatus": {
      "SAVED": 2,
      "APPLIED": 8,
      "RECRUITER_CONTACTED": 1,
      "RECRUITER_CALL": 2,
      "TECHNICAL_INTERVIEW": 3,
      "FINAL_INTERVIEW": 2,
      "OFFER": 1,
      "REJECTED": 4,
      "WITHDRAWN": 0,
      "GHOSTED": 1
    },
    "needFollowUp": 3,
    "overdue": 1
  },
  "followUps": {
    "today": [ /* Application objects */ ],
    "overdue": [ /* Application objects */ ],
    "upcoming": [ /* Application objects */ ]
  },
  "recent": [ /* latest Application objects */ ]
}
```

| Field                 | Description                                       |
| --------------------- | ------------------------------------------------- |
| `totals.total`        | Total applications.                               |
| `totals.byStatus`     | Count per status value.                           |
| `totals.needFollowUp` | Count with follow-up due today or upcoming.       |
| `totals.overdue`      | Count with follow-up overdue.                     |
| `followUps.today`     | Applications with follow-up due today.            |
| `followUps.overdue`   | Applications with follow-up overdue.              |
| `followUps.upcoming`  | Applications with an upcoming follow-up.          |
| `recent`              | Most recently added applications.                 |

---

## Action Center

### GET `/api/action-center`

Returns urgency-ordered follow-ups (`overdue`, `today`, `upcoming`), active
applications with no update for 14 days (`stale`), and `pendingProposals` from
Gmail sync.

## Applications

### GET `/api/applications`

List applications, with optional search, filtering, and sorting.

**Query parameters** (all optional)

| Param            | Type   | Description                                                        |
| ---------------- | ------ | ----------------------------------------------------------------- |
| `search`         | string | Case-insensitive match across company, title, location, contact name, notes. |
| `location`       | string | Partial location match.                                           |
| `status`         | string | Filter by a Status value.                                         |
| `workType`       | string | Filter by a Work Type value.                                      |
| `employmentType` | string | Filter by an Employment Type value.                               |
| `followUp`       | string | One of `scheduled`, `today`, `overdue`, or `upcoming`.             |
| `sortBy`         | string | One of `newest` (default), `oldest`, `followUp`, `company`, `status`, `salary`. |

**Example**

```http
GET /api/applications?search=developer&status=APPLIED&sortBy=followUp
```

**Response 200**

```json
[ /* array of Application objects */ ]
```

Returns `[]` when no applications match.

---

### GET `/api/applications/:id`

Fetch a single application.

**Response 200** — Application object.
**Response 404** — not found.

### GET `/api/applications/:id/activity`

Returns append-only application activity, newest first. Each entry has `type`,
`summary`, optional metadata, and `createdAt`.

---

### POST `/api/applications`

Create an application.

**Request body**

Required: `companyName`, `jobTitle`, `status`. All other
[JobApplication fields](DATA-MODEL.md#jobapplication) optional. `id`,
`followUpStatus`, `createdAt`, `updatedAt` are ignored if sent.

```json
{
  "companyName": "Acme Corp",
  "jobTitle": "Full Stack Developer",
  "status": "APPLIED",
  "workType": "REMOTE",
  "employmentType": "FULL_TIME",
  "salaryMin": 60000,
  "salaryMax": 80000,
  "currency": "EUR",
  "appliedDate": "2026-06-10",
  "followUpDate": "2026-06-20",
  "contactName": "Jane Recruiter",
  "contactEmail": "jane@acme.example",
  "jobUrl": "https://acme.example/jobs/42",
  "notes": "Three interview stages mentioned."
}
```

**Response 201** — created Application object.
**Response 400** — validation error.

---

### PUT `/api/applications/:id`

Update an existing application. Accepts the same fields as create. Required
fields must remain valid.

**Response 200** — updated Application object.
**Response 400** — validation error.
**Response 404** — not found.

---

### DELETE `/api/applications/:id`

Delete an application.

**Response 204** — deleted, no body.
**Response 404** — not found.

### POST `/api/applications/:id/analyze`

Analyzes the saved job description against the AI profile, persists the
structured result, and returns the updated Application object. Requires a job
description, resume text or skills in `/api/profile`, and `OPENAI_API_KEY` on
the server.

Changing the job description clears any previous analysis so stale results are
not displayed.

---

## AI Profile

The profile stores the single user's career context for future AI analysis.

### GET `/api/profile`

Returns the profile. Before it is first saved, all fields and `updatedAt` are
`null`.

### PUT `/api/profile`

Replaces the profile and returns the saved value. Accepted fields:
`resumeText`, `skills`, `targetRoles`, `targetSalary`, and `dealBreakers`.
Empty or omitted fields are stored as `null`.

---

## Validation summary

Enforced on POST and PUT (full rules in
[DATA-MODEL.md](DATA-MODEL.md#validation-rules)):

- `companyName`, `jobTitle` — non-empty.
- `status` — valid Status value.
- `workType`, `employmentType` — valid value when provided.
- `salaryMin` ≤ `salaryMax` when both provided.
- `jobUrl` — valid URL when provided.
- `contactEmail` — valid email when provided.
