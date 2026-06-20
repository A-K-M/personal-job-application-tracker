import { describe, expect, it } from 'vitest';
import { followUpStatus } from '../src/lib/followup';

// Dates are compared by UTC calendar date (date-only values are stored as
// UTC midnight), so tests use explicit UTC instants.
const today = new Date('2026-06-20T12:00:00Z');

describe('followUpStatus', () => {
  it('returns "none" when there is no follow-up date', () => {
    expect(followUpStatus(null, today)).toBe('none');
    expect(followUpStatus(undefined, today)).toBe('none');
  });

  it('returns "today" when the follow-up date is today (ignoring time)', () => {
    expect(followUpStatus(new Date('2026-06-20T23:30:00Z'), today)).toBe('today');
  });

  it('returns "upcoming" when the follow-up date is in the future', () => {
    expect(followUpStatus(new Date('2026-06-21T00:00:00Z'), today)).toBe(
      'upcoming',
    );
  });

  it('returns "overdue" when the follow-up date is in the past', () => {
    expect(followUpStatus(new Date('2026-06-19T23:59:00Z'), today)).toBe(
      'overdue',
    );
  });

  it('accepts ISO date strings', () => {
    expect(followUpStatus('2026-06-21', today)).toBe('upcoming');
  });
});
