# Development Process

This project was built with Claude Code using an MCP, a Skill, and a subagent as
part of the workflow. This log records each one with evidence.

## Summary

| Requirement | Used                                         | Purpose                                              |
| ----------- | -------------------------------------------- | ---------------------------------------------------- |
| **MCP**     | Claude Preview (`mcp__Claude_Preview__*`)    | Run the Vite app, drive pages, capture screenshots.  |
| **Skill**   | `superpowers:test-driven-development`         | Test-first backend build (and `brainstorming`, `writing-plans`). |
| **Subagent**| `cavecrew-reviewer`                          | Review each day's diff before sign-off.              |

---

## MCP — Claude Preview

**What:** Browser preview MCP server. Starts the running frontend, navigates the
five pages, and captures screenshots.

**Why:** Doubles as verification (UI actually renders + works) and as the source
of the README/portfolio screenshots (Day 4 deliverable).

**Evidence:**
- Day 1: created `.claude/launch.json` (web dev server), ran `preview_start`,
  and verified both the Applications list page (rendering 10 seeded rows with
  status badges, salary ranges, dates) and the Add Application form via
  `preview_screenshot`. Used `preview_network` to diagnose a dead-backend 500
  (API process had been killed; restarted, confirmed 200 + data).
- Screenshots saved under `docs/screenshots/` (added Day 3–4).

---

## Skill — Test-Driven Development

**What:** `superpowers:test-driven-development`. Write a failing test, implement
the minimum to pass, refactor. Applied to backend validation, follow-up logic,
and each API endpoint.

**Why:** The MVP was scoped for full TDD. Backend correctness (validation,
search/filter/sort, dashboard counts, follow-up status) is the highest-risk
area and is well suited to test-first.

**Related skills also used:** `superpowers:brainstorming` (design),
`superpowers:writing-plans` (implementation plan).

**Evidence:**
- Backend test suites under `server/test/`.
- `npm test` output.
- Day 1: red→green cycles for `POST /api/applications` (create + 400 on missing
  required fields), `GET /api/applications` (empty list, newest-first), the
  JSON error handler (malformed body), and the frontend `ApplicationForm`
  (blocks submit + shows error when empty; submits values when filled). Each
  test was watched failing before implementation. Final: 7 tests passing
  (5 backend, 2 frontend).

---

## Subagent — cavecrew-reviewer

**What:** A read-only diff/branch reviewer subagent. Given each day's changes,
returns severity-tagged, one-line findings.

**Why:** A real quality gate at each day-by-day checkpoint, separate from the
author. Findings are triaged and fixed before the day is signed off.

**Evidence:**
- Review reports pasted below per day.
- _Log entries added per day._

### Day 1 review

`cavecrew-reviewer` reviewed the Day 1 source. Findings and resolutions:

- 🔴 GET handler missing try/catch — unhandled rejection if Prisma throws
  (Express 4 doesn't catch async errors). **Fixed:** `asyncHandler` wrapper +
  central `errorHandler` middleware; covered by a malformed-body test.
- 🔴 POST handler missing try/catch — same issue. **Fixed** as above.
- 🟡 Server doesn't disconnect Prisma on shutdown. **Fixed:** SIGINT/SIGTERM
  handlers close the server and call `prisma.$disconnect()`.
- 🟡 `catch (err: any)` in ApplicationNewPage. **Fixed:** `err: unknown` +
  `axios.isAxiosError` guard.
- 🟡 `ApplicationInput` typed as `Record<string, unknown>`. **Accepted** for
  Day 1; tighten later if needed.

Total: 2🔴 3🟡 — both 🔴 and two 🟡 fixed, one 🟡 accepted with rationale.

### Day 2 review

`cavecrew-reviewer` reviewed the Day 2 changes. Findings and resolutions:

- 🔴 `handleStatusChange` didn't clear prior error state — a stale error from a
  failed operation persisted after a later successful status change.
  **Fixed:** `setError(null)` at the start of the handler.
- 🟡 PUT race: findUnique-then-update could return 500 (not 404) if the row was
  deleted in between (Prisma P2025). **Fixed:** update directly, catch P2025 →
  404 via `isRecordNotFound`; also removes an extra query.
- 🟡 DELETE race: same pattern. **Fixed** the same way.

Total: 1🔴 2🟡 — all fixed. Existing 404 tests still pass, confirming the
catch-based refactor preserves behavior.

#### Day 2 TDD / MCP notes

- TDD: red→green for GET-one (200/404), PUT (200/404/400), DELETE (204/404),
  and the validation rules (salaryMin>salaryMax, invalid URL, invalid email),
  plus frontend `appToInput` mapper and the detail-page delete-confirm flow.
  Final: 20 tests passing (15 backend, 5 frontend).
- MCP (Claude Preview): verified the detail page renders all fields + status
  dropdown + edit/delete; drove the status `<select>` and confirmed a
  `PUT /api/applications/:id → 200` via `preview_network` (status persisted).

### Day 3 review

`cavecrew-reviewer` reviewed the Day 3 changes. Finding and resolution:

- 🔴 `followup.ts` `dateKey()` used local-time getters (`getDate`/`getMonth`/
  `getFullYear`) on dates stored as UTC midnight. In timezones west of UTC the
  calendar date shifted by a day, misclassifying follow-ups (e.g. a date set
  for today read as overdue). **Reproduced** by running the suite under
  `TZ=America/New_York` (2 dashboard tests failed). **Fixed:** compare by UTC
  calendar date (`getUTC*`); updated the unit test to explicit UTC instants.
  Verified green under default (UTC+6:30), `America/New_York`, and `Asia/Tokyo`.

Total: 1🔴 — fixed and verified across three timezones.

#### Day 3 TDD / MCP notes

- TDD: red→green for the pure `followUpStatus` classifier (none/today/
  upcoming/overdue + ISO strings), list search/filter/sort + derived
  `followUpStatus` field, the dashboard endpoint (totals, byStatus, follow-up
  buckets, recent), and the frontend `FollowUpBadge`. Final: 38 tests passing
  (29 backend, 9 frontend).
- MCP (Claude Preview): verified the dashboard page (6 summary cards, Due
  today / Overdue / Upcoming sections, recent list) against the API payload,
  and the list page's search/filter/sort controls + follow-up badge rendering.

### Day 4 review

Day 4 was polish only — empty/loading/error states already existed from earlier
days; added a 404 catch-all page and a footer. No new business logic, so
`cavecrew-reviewer` was not re-run (the subagent gate ran on Days 1–3, which
contained all the substantive logic). Final verification: 38 tests passing
(29 backend, 9 frontend), web build clean, dashboard verified via Claude
Preview MCP.
