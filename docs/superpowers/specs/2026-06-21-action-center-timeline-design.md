# Action Center and Timeline — Design

Status: Approved

Adds a single-user Action Center and an append-only activity timeline. The
Action Center groups overdue, due-today, upcoming, and stale active
applications, plus pending Gmail review proposals. Every application create,
status change, and follow-up change records a timeline event. Gmail approval
records an event on the affected application.

## API

- `GET /api/action-center` returns follow-up groups, stale active applications
  (no update for 14 days), and `pendingProposals`.
- `GET /api/applications/:id/activity` returns the application's activity,
  newest first.

## Data

`ApplicationActivity` stores `applicationId`, event `type`, `summary`, optional
`metadataJson`, and `createdAt`. Events are append-only.

## UI

- `/actions` is a dark-glass urgency-ordered Action Center.
- Application detail displays its recent activity timeline.
