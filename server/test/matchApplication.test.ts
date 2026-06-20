import { describe, expect, it } from 'vitest';
import { matchApplication } from '../src/lib/matchApplication';

const apps = [
  { id: 'a', companyName: 'Acme Corp', jobTitle: 'Backend Engineer' },
  { id: 'b', companyName: 'Globex LLC', jobTitle: 'Frontend Developer' },
];

describe('matchApplication', () => {
  it('matches by normalized company name (ignoring suffix/case)', () => {
    expect(matchApplication(apps, { company: 'ACME, Inc.' })).toBe('a');
  });

  it('returns null when no company matches', () => {
    expect(matchApplication(apps, { company: 'Initech' })).toBeNull();
  });

  it('returns null without a company', () => {
    expect(matchApplication(apps, { jobTitle: 'Backend Engineer' })).toBeNull();
  });

  it('returns null when the company is ambiguous (multiple matches)', () => {
    const dupes = [
      { id: 'a', companyName: 'Acme', jobTitle: 'Backend Engineer' },
      { id: 'a2', companyName: 'Acme', jobTitle: 'Data Engineer' },
    ];
    expect(matchApplication(dupes, { company: 'Acme' })).toBeNull();
  });

  it('disambiguates multiple company matches by job title', () => {
    const dupes = [
      { id: 'a', companyName: 'Acme', jobTitle: 'Backend Engineer' },
      { id: 'a2', companyName: 'Acme', jobTitle: 'Frontend Developer' },
    ];
    expect(
      matchApplication(dupes, { company: 'Acme', jobTitle: 'Frontend Developer' }),
    ).toBe('a2');
  });
});
