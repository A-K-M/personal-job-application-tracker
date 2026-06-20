# Gmail Email Sync — Design

Date: 2026-06-20
Status: Approved (brainstorm)

Adds the ability to pull job-related emails from the user's Gmail, classify and
extract them with the existing OpenAI integration, and turn them into reviewed
proposals that create new applications or update the status of existing ones.

## Decisions

- **Auth:** Google OAuth via a one-time CLI consent script. Refresh token stored
  server-side; no in-app login UI.
- **Scope:** Create new applications from confirmation emails **and** update the
  status of existing applications from interview / rejection / offer emails.
- **Flow:** Sync never writes to applications directly. It produces a review
  queue; the user approves or rejects each proposal.
- **Trigger:** Manual "Sync now" button (v1). No scheduler yet.
- **Extraction:** Reuse the OpenAI Responses API pattern from `lib/ai.ts`
  (strict json_schema, email body treated as untrusted content).
- **New dependency:** `googleapis`.

## Architecture

External services (Gmail, OpenAI) sit behind small lib interfaces. The sync
service receives them injected, so the pipeline is unit-testable without
network access.

```
CLI: npm run gmail:auth ──> stores refresh token in EmailSync
"Sync now" → POST /api/email-sync/run
   gmail.ts: list + fetch new messages (since cursor, job-ish query)
   → emailExtract.ts (LLM): classify + extract {type, company, title, confidence}
   → emailSyncService.ts: dedupe, match existing app, build PROPOSALS (no writes)
Review page → approve/reject each proposal → applies create / status update
```

## Schema (new models)

```prisma
model EmailSync {            // single row, id=1 — like Profile
  id           Int      @id @default(1)
  email        String?
  refreshToken String?        // plaintext in SQLite (see Security)
  lastSyncedAt DateTime?
  updatedAt    DateTime @updatedAt
}

model ProcessedEmail {        // dedupe — never reprocess a message
  id             String   @id @default(cuid())
  gmailMessageId String   @unique
  processedAt    DateTime @default(now())
}

model SyncProposal {          // the review queue
  id                  String   @id @default(cuid())
  gmailMessageId      String
  emailType           String   // confirmation | interview | rejection | offer | other
  action              String   // create | update
  targetApplicationId String?  // set when matched to an existing application
  proposedStatus      String?  // APPLIED / TECHNICAL_INTERVIEW / REJECTED / OFFER …
  company             String?
  jobTitle            String?
  location            String?
  confidence          Float?
  subject             String?
  snippet             String?
  state               String   @default("pending") // pending | approved | rejected
  createdAt           DateTime @default(now())
}
```

## Components

- **`lib/gmail.ts`** — builds an OAuth client from the stored refresh token;
  `listMessageIds(query)` and `getMessage(id) -> { subject, from, date,
  bodyText, snippet }` (base64 decode, prefer `text/plain`).
- **`lib/emailExtract.ts`** — LLM classify + extract via OpenAI Responses API,
  strict json_schema `{ isJobEmail, emailType, companyName, jobTitle, location,
  confidence }`. Email body treated as untrusted (reuse the guard from
  `lib/ai.ts`). Reuses `getAiModel()` and `AiNotConfiguredError`.
- **`lib/matchApplication.ts`** — pure function. Normalizes company name (lower-
  case, strip suffixes like Inc/Ltd) and title, finds an existing application.
  One match → attach as `targetApplicationId`; ambiguous or none → leave null
  (review UI offers "create new").
- **`lib/emailSyncService.ts`** — orchestrates the pipeline. Receives the Gmail
  client and extractor injected for tests. Writes `ProcessedEmail` +
  `SyncProposal` rows; updates the cursor; never touches `JobApplication`.
- **`scripts/gmail-auth.ts`** — loopback OAuth flow (`npm run gmail:auth`);
  exchanges the code and writes the refresh token + email to `EmailSync`.
- **`routes/emailSync.ts`** — the endpoints below.

## Endpoints

All follow existing `asyncHandler` + `errorHandler` conventions.

- `GET /api/email-sync/status` → `{ connected, email, lastSyncedAt, pendingCount }`
- `POST /api/email-sync/run` → runs the pipeline; returns
  `{ fetched, proposed, skipped }`
- `GET /api/email-sync/proposals` → pending proposals
- `POST /api/email-sync/proposals/:id/approve` → applies the proposal (create
  via the existing create/validation path, or update an application's status);
  returns the affected application
- `POST /api/email-sync/proposals/:id/reject` → marks the proposal rejected

### Apply semantics

- `action: create` → create a `JobApplication` from the proposal
  (`company`, `jobTitle`, `location`, `status` = `proposedStatus` or `APPLIED`).
- `action: update` → set `status = proposedStatus` on `targetApplicationId`.
- A `create` proposal whose review is confirmed despite low confidence is still
  inserted only on explicit approve.

## Frontend

- New page at `/sync`, nav link "Email Sync".
- **Status card**: connected email, last sync time, pending count, "Sync now"
  button (disabled while running).
- **Review table**: one row per pending proposal — subject/snippet, detected
  type, company · title, action label ("Create new" or "→ move *Globex* to
  Technical Interview"), confidence, Approve / Reject buttons. Approving clears
  the row; rejecting clears it too.
- `api/client.ts` additions for the five endpoints.

## Error handling

- No refresh token → 400 "Connect Gmail: run `npm run gmail:auth`".
- `AiNotConfiguredError` → 503.
- Gmail auth revoked/expired → 401 "Reconnect Gmail".
- Per-message extraction failure → skip and count; do not abort the whole run.

## Security

- `gmail.readonly` scope only.
- Email body is untrusted input → never passed as LLM instructions (reuse the
  `lib/ai.ts` guard).
- Refresh token stored plaintext in SQLite — acceptable for a single-user local
  app. Client id/secret live in `server/.env` (gitignored); `dev.db` is already
  gitignored. Never log tokens.
- Review-before-apply contains LLM mistakes; nothing mutates applications without
  an explicit approve.

## Testing (TDD)

- **Unit:** `matchApplication` (normalize + match, ambiguous → null);
  proposal-decision logic (extraction result + existing apps → create vs update);
  Gmail body decode from a sample payload.
- **Integration:** endpoints with **fake** Gmail client and **fake** extractor
  injected (no network) — `run` produces proposals, dedupe via `ProcessedEmail`,
  `approve` creates/updates correctly, `reject` marks rejected.
- Mocking the two external services is unavoidable; all other logic is exercised
  for real against the test SQLite database.

## Build phases (one spec, phased plan)

- **A.** Schema + `lib/gmail.ts` + `scripts/gmail-auth.ts` + `GET status`.
- **B.** `lib/emailExtract.ts` + `lib/matchApplication.ts` +
  `lib/emailSyncService.ts` + `POST run`.
- **C.** Review endpoints (`proposals`, `approve`, `reject`) + apply logic.
- **D.** Frontend `/sync` page + client.

## Out of scope (later)

- Scheduled/background polling.
- Non-Gmail providers (IMAP, forward-to-webhook).
- Encrypted token storage / multi-user.
- Auto-apply without review.
