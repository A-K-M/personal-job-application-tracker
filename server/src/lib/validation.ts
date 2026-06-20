import { z, type ZodError } from 'zod';
import { EMPLOYMENT_TYPES, STATUSES, WORK_TYPES } from './enums';

// Validation for an application payload. Required: company, title, status.
// Conditional: valid URL/email when present, salaryMin <= salaryMax.
export const createApplicationSchema = z
  .object({
    companyName: z.string().trim().min(1, 'Company name is required'),
    jobTitle: z.string().trim().min(1, 'Job title is required'),
    status: z.enum(STATUSES, { message: 'Status is required' }),
    jobUrl: z.string().url('Job URL must be a valid URL').optional(),
    location: z.string().optional(),
    workType: z.enum(WORK_TYPES).optional(),
    employmentType: z.enum(EMPLOYMENT_TYPES).optional(),
    salaryMin: z.number().int().optional(),
    salaryMax: z.number().int().optional(),
    currency: z.string().optional(),
    appliedDate: z.coerce.date().optional(),
    followUpDate: z.coerce.date().optional(),
    contactName: z.string().optional(),
    contactEmail: z.string().email('Contact email must be valid').optional(),
    contactPhone: z.string().optional(),
    contactLinkedIn: z.string().optional(),
    notes: z.string().optional(),
    jobDescription: z
      .string()
      .max(50_000, 'Job description must be 50,000 characters or fewer')
      .nullable()
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.salaryMin != null &&
      data.salaryMax != null &&
      data.salaryMin > data.salaryMax
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['salaryMax'],
        message: 'Salary maximum must be greater than minimum',
      });
    }
  });

// PUT replaces the whole record; same shape and rules as create.
export const updateApplicationSchema = createApplicationSchema;

const profileField = (label: string, max: number) =>
  z.string().trim().max(max, `${label} must be ${max.toLocaleString()} characters or fewer`).nullable().default(null);

// The single-user profile is replaced as one document. Defaults make omitted
// fields explicit nulls so clearing a field also clears it in the database.
export const profileSchema = z.object({
  resumeText: profileField('Resume', 50_000),
  skills: profileField('Skills', 10_000),
  targetRoles: profileField('Target roles', 5_000),
  targetSalary: profileField('Target salary', 500),
  dealBreakers: profileField('Deal-breakers', 5_000),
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
