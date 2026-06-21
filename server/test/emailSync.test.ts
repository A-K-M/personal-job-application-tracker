import { beforeEach, describe, expect, it } from 'vitest';
import type { EmailExtraction } from '../src/lib/emailExtract';
import type { GmailMessage } from '../src/lib/gmail';
import { runSync } from '../src/lib/emailSyncService';
import { prisma } from '../src/lib/prisma';

function msg(id: string, subject: string): GmailMessage {
  return { id, subject, from: 'x@y.com', date: '', bodyText: '', snippet: subject };
}

const extractions: Record<string, EmailExtraction> = {
  m1: {
    isJobEmail: true,
    emailType: 'confirmation',
    companyName: 'Acme Corp',
    jobTitle: 'QA Engineer',
    location: null,
    confidence: 0.9,
  },
  m2: {
    isJobEmail: true,
    emailType: 'interview',
    companyName: 'Globex',
    jobTitle: 'Backend Engineer',
    location: null,
    confidence: 0.8,
  },
  m3: {
    isJobEmail: false,
    emailType: 'other',
    companyName: null,
    jobTitle: null,
    location: null,
    confidence: 0.2,
  },
};

function deps(ids: string[]) {
  return {
    prisma,
    listMessageIds: async () => ids,
    getMessage: async (id: string) => msg(id, `subject ${id}`),
    extract: async (m: GmailMessage) => extractions[m.id],
  };
}

describe('runSync', () => {
  beforeEach(async () => {
    await prisma.jobApplication.create({
      data: {
        id: 'globex-app',
        companyName: 'Globex LLC',
        jobTitle: 'Backend Engineer',
        status: 'APPLIED',
      },
    });
  });

  it('creates proposals: create when unmatched, update when matched, skips non-job mail', async () => {
    const result = await runSync(deps(['m1', 'm2', 'm3']));

    expect(result).toEqual({ fetched: 3, proposed: 2, skipped: 1, errors: 0 });

    const create = await prisma.syncProposal.findFirst({ where: { gmailMessageId: 'm1' } });
    expect(create?.action).toBe('create');
    expect(create?.company).toBe('Acme Corp');
    expect(create?.proposedStatus).toBe('APPLIED');

    const update = await prisma.syncProposal.findFirst({ where: { gmailMessageId: 'm2' } });
    expect(update?.action).toBe('update');
    expect(update?.targetApplicationId).toBe('globex-app');
    expect(update?.proposedStatus).toBe('TECHNICAL_INTERVIEW');
  });

  it('does not reprocess messages on a second run (dedupe)', async () => {
    await runSync(deps(['m1', 'm2', 'm3']));
    const second = await runSync(deps(['m1', 'm2', 'm3']));

    expect(second.proposed).toBe(0);
    expect(await prisma.processedEmail.count()).toBe(3);
    expect(await prisma.syncProposal.count()).toBe(2);
  });

  it('surfaces extraction failures as errors and leaves them unprocessed', async () => {
    const failing = {
      prisma,
      listMessageIds: async () => ['m1'],
      getMessage: async (id: string) => msg(id, `subject ${id}`),
      extract: async () => {
        throw new Error('insufficient_quota');
      },
    };

    const result = await runSync(failing);

    expect(result.errors).toBe(1);
    expect(result.errorMessage).toContain('insufficient_quota');
    expect(result.proposed).toBe(0);
    // Not marked processed, so a later (funded) run retries it.
    expect(await prisma.processedEmail.count()).toBe(0);
  });

  it('records the sync cursor', async () => {
    await runSync(deps(['m1']));
    const row = await prisma.emailSync.findUnique({ where: { id: 1 } });
    expect(row?.lastSyncedAt).toBeTruthy();
  });
});
