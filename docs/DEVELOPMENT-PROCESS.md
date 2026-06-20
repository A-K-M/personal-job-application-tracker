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
_pending_

### Day 3 review
_pending_

### Day 4 review
_pending_
