import { describe, expect, it } from 'vitest';
import { applicationsToCsv, csvToApplicationInputs } from '../src/lib/csv';
import type { Application } from '../src/lib/types';

const application: Application = {
  id: '1',
  companyName: 'Acme, Inc.',
  jobTitle: 'Engineer',
  status: 'APPLIED',
  notes: 'First line\nSecond "quoted" line',
  createdAt: '2026-06-20T00:00:00.000Z',
  updatedAt: '2026-06-20T00:00:00.000Z',
};

describe('application CSV backup', () => {
  it('round-trips commas, quotes, and newlines', () => {
    const parsed = csvToApplicationInputs(applicationsToCsv([application]));

    expect(parsed).toEqual([
      expect.objectContaining({
        companyName: 'Acme, Inc.',
        jobTitle: 'Engineer',
        status: 'APPLIED',
        notes: 'First line\nSecond "quoted" line',
      }),
    ]);
  });

  it('rejects rows without required values', () => {
    expect(() => csvToApplicationInputs('companyName,jobTitle\nAcme,')).toThrow(
      'requires companyName and jobTitle',
    );
  });
});
