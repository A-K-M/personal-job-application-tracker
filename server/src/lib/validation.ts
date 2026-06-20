import { z, type ZodError } from 'zod';
import { EMPLOYMENT_TYPES, STATUSES, WORK_TYPES } from './enums';

// Validation for creating an application. Required: company, title, status.
// Full conditional rules (salary range, URL, email) are added in Day 2.
export const createApplicationSchema = z.object({
  companyName: z.string().trim().min(1, 'Company name is required'),
  jobTitle: z.string().trim().min(1, 'Job title is required'),
  status: z.enum(STATUSES, { message: 'Status is required' }),
  jobUrl: z.string().optional(),
  location: z.string().optional(),
  workType: z.enum(WORK_TYPES).optional(),
  employmentType: z.enum(EMPLOYMENT_TYPES).optional(),
  salaryMin: z.number().int().optional(),
  salaryMax: z.number().int().optional(),
  currency: z.string().optional(),
  appliedDate: z.coerce.date().optional(),
  followUpDate: z.coerce.date().optional(),
  contactName: z.string().optional(),
  contactEmail: z.string().optional(),
  contactPhone: z.string().optional(),
  contactLinkedIn: z.string().optional(),
  notes: z.string().optional(),
});

/**
 * Flattens a ZodError into a { field: message } map for API responses.
 */
export function formatZodError(error: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === 'string' && !fields[key]) {
      fields[key] = issue.message;
    }
  }
  return fields;
}
