import { prisma } from './prisma';

/** Records an immutable event for an application timeline. */
export function recordActivity(
  applicationId: string,
  type: string,
  summary: string,
  metadata?: Record<string, unknown>,
) {
  return prisma.applicationActivity.create({
    data: {
      applicationId,
      type,
      summary,
      metadataJson: metadata ? JSON.stringify(metadata) : null,
    },
  });
}
