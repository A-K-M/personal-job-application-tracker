import type { Prisma } from '@prisma/client';

/** Records an immutable event for an application timeline. */
export function recordActivity(
  db: Prisma.TransactionClient,
  applicationId: string,
  type: string,
  summary: string,
  metadata?: Record<string, unknown>,
) {
  return db.applicationActivity.create({
    data: {
      applicationId,
      type,
      summary,
      metadataJson: metadata ? JSON.stringify(metadata) : null,
    },
  });
}
