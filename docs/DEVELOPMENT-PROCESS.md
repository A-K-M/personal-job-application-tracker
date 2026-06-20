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
- Screenshots saved under `docs/screenshots/` (added Day 3–4).
- _Log entries added as captured._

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
- _Log entries added per day._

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
_pending_

### Day 2 review
_pending_

### Day 3 review
_pending_

### Day 4 review
_pending_
