// Canonical allowed values for the enum-like string fields. Zod validates
// against these, and the frontend mirrors them for dropdowns.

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
