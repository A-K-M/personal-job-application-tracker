import type { PrismaClient } from '@prisma/client';
import type { EmailExtraction } from './emailExtract';
import type { GmailMessage } from './gmail';
import { matchApplication } from './matchApplication';

// Gmail query: recent, job-ish mail. The LLM makes the final isJobEmail call.
export const SEARCH_QUERY =
  'newer_than:30d (subject:(application OR applying OR interview OR interviewing OR offer OR recruiter) OR "thank you for applying" OR "your application")';

const STATUS_BY_TYPE: Record<string, string> = {
  confirmation: 'APPLIED',
  interview: 'TECHNICAL_INTERVIEW',
  rejection: 'REJECTED',
  offer: 'OFFER',
};

export interface SyncDeps {
  prisma: PrismaClient;
  listMessageIds: () => Promise<string[]>;
  getMessage: (id: string) => Promise<GmailMessage>;
  extract: (message: GmailMessage) => Promise<EmailExtraction>;
  now?: Date;
}

export interface SyncResult {
  fetched: number;
  proposed: number;
  skipped: number;
  errors: number;
  errorMessage?: string;
}

/**
 * Pulls recent emails, classifies them, and writes review proposals. Never
 * touches JobApplication — proposals are applied later on approval.
 */
export async function runSync(deps: SyncDeps): Promise<SyncResult> {
  const { prisma } = deps;
  const now = deps.now ?? new Date();

  const ids = await deps.listMessageIds();
  const processed = new Set(
    (
      await prisma.processedEmail.findMany({ select: { gmailMessageId: true } })
    ).map((p) => p.gmailMessageId),
  );
  const apps = await prisma.jobApplication.findMany({
    select: { id: true, companyName: true, jobTitle: true },
  });

  let proposed = 0;
  let skipped = 0;
  let errors = 0;
  let errorMessage: string | undefined;

  for (const id of ids) {
    if (processed.has(id)) continue;

    const message = await deps.getMessage(id);

    let extraction: EmailExtraction;
    try {
      extraction = await deps.extract(message);
    } catch (err) {
      // Transient extraction failure — leave unprocessed so a later run retries,
      // and surface the reason instead of silently skipping.
      errors += 1;
      errorMessage ??= err instanceof Error ? err.message : String(err);
      continue;
    }

    await prisma.processedEmail.create({ data: { gmailMessageId: id } });

    if (!extraction.isJobEmail || extraction.emailType === 'other') {
      skipped += 1;
      continue;
    }

    const targetApplicationId = matchApplication(apps, {
      company: extraction.companyName,
      jobTitle: extraction.jobTitle,
    });

    await prisma.syncProposal.create({
      data: {
        gmailMessageId: id,
        emailType: extraction.emailType,
        action: targetApplicationId ? 'update' : 'create',
        targetApplicationId,
        proposedStatus: STATUS_BY_TYPE[extraction.emailType] ?? null,
        company: extraction.companyName,
        jobTitle: extraction.jobTitle,
        location: extraction.location,
        confidence: extraction.confidence,
        subject: message.subject,
        snippet: message.snippet,
        state: 'pending',
      },
    });
    proposed += 1;
  }

  await prisma.emailSync.upsert({
    where: { id: 1 },
    create: { id: 1, lastSyncedAt: now },
    update: { lastSyncedAt: now },
  });

  return { fetched: ids.length, proposed, skipped, errors, errorMessage };
}
