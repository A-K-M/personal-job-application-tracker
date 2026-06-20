import { describe, expect, it } from 'vitest';
import { appToInput } from '../src/lib/appToInput';
import type { Application } from '../src/lib/types';

const base: Application = {
  id: '1',
  companyName: 'Acme',
  jobTitle: 'Dev',
  status: 'APPLIED',
  jobUrl: null,
  location: null,
  workType: null,
  employmentType: null,
  salaryMin: null,
  salaryMax: null,
  currency: null,
  appliedDate: null,
  followUpDate: null,
  contactName: null,
  contactEmail: null,
  contactPhone: null,
  contactLinkedIn: null,
  notes: null,
  createdAt: '2026-06-01T00:00:00.000Z',
  updatedAt: '2026-06-01T00:00:00.000Z',
};

describe('appToInput', () => {
  it('keeps required fields and drops null/empty optionals', () => {
    const out = appToInput(base);
    expect(out).toEqual({
      companyName: 'Acme',
      jobTitle: 'Dev',
      status: 'APPLIED',
      jobDescription: null,
    });
  });

  it('includes optional fields that have values', () => {
    const out = appToInput({
      ...base,
      location: 'Berlin',
      salaryMin: 50000,
      salaryMax: 70000,
      followUpDate: '2026-07-01T00:00:00.000Z',
    });
    expect(out).toMatchObject({
      location: 'Berlin',
      salaryMin: 50000,
      salaryMax: 70000,
      followUpDate: '2026-07-01T00:00:00.000Z',
    });
  });
});
