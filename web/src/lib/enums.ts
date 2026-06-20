// Mirror of server/src/lib/enums.ts. Keep in sync when adding values.

export const STATUSES = [
  'SAVED',
  'APPLIED',
  'RECRUITER_CONTACTED',
  'RECRUITER_CALL',
  'TECHNICAL_INTERVIEW',
  'FINAL_INTERVIEW',
  'OFFER',
  'REJECTED',
  'WITHDRAWN',
  'GHOSTED',
] as const;

export const WORK_TYPES = ['ONSITE', 'HYBRID', 'REMOTE'] as const;

export const EMPLOYMENT_TYPES = [
  'FULL_TIME',
  'PART_TIME',
  'CONTRACT',
  'INTERNSHIP',
  'FREELANCE',
] as const;

export type Status = (typeof STATUSES)[number];
export type WorkType = (typeof WORK_TYPES)[number];
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

/** Turns an enum value like RECRUITER_CALL into "Recruiter Call". */
export function humanize(value: string): string {
  return value
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
