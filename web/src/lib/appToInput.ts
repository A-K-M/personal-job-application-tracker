import type { Application, ApplicationInput } from './types';

const OPTIONAL_TEXT = [
  'jobUrl',
  'location',
  'workType',
  'employmentType',
  'currency',
  'contactName',
  'contactEmail',
  'contactPhone',
  'contactLinkedIn',
  'notes',
] as const;

/**
 * Converts an Application into a PUT/POST payload, dropping null/empty fields
 * so they pass the server's optional-field validation.
 */
export function appToInput(app: Application): ApplicationInput {
  const out: ApplicationInput = {
    companyName: app.companyName,
    jobTitle: app.jobTitle,
    status: app.status,
  };
  for (const key of OPTIONAL_TEXT) {
    const value = app[key];
    if (value != null && value !== '') out[key] = value;
  }
  if (app.salaryMin != null) out.salaryMin = app.salaryMin;
  if (app.salaryMax != null) out.salaryMax = app.salaryMax;
  if (app.appliedDate) out.appliedDate = app.appliedDate;
  if (app.followUpDate) out.followUpDate = app.followUpDate;
  out.jobDescription = app.jobDescription || null;
  return out;
}
