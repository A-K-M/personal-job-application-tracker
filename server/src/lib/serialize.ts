import type { JobApplication } from '@prisma/client';
import { followUpStatus } from './followup';

// Adds the derived followUpStatus field to an application for API responses.
export function serializeApplication(app: JobApplication, today?: Date) {
  return { ...app, followUpStatus: followUpStatus(app.followUpDate, today) };
}
