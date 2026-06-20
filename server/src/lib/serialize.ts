import type { JobApplication } from '@prisma/client';
import { followUpStatus } from './followup';

// Adds the derived followUpStatus field to an application for API responses.
export function serializeApplication(app: JobApplication, today?: Date) {
  const { aiAnalysisJson, ...application } = app;
  let analysis = null;
  if (aiAnalysisJson) {
    try {
      analysis = JSON.parse(aiAnalysisJson);
    } catch {
      analysis = null;
    }
  }
  return {
    ...application,
    analysis,
    followUpStatus: followUpStatus(app.followUpDate, today),
  };
}
