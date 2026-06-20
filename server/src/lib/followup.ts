export type FollowUpStatus = 'none' | 'upcoming' | 'today' | 'overdue';

// UTC date key (YYYYMMDD) so comparison ignores the time component. Date-only
// values are stored as UTC midnight, so UTC getters compare them consistently
// regardless of server timezone.
function dateKey(d: Date): number {
  return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
}

/**
 * Classifies a follow-up date relative to today, comparing date-only in
 * server local time.
 */
export function followUpStatus(
  followUpDate: Date | string | null | undefined,
  today: Date = new Date(),
): FollowUpStatus {
  if (!followUpDate) return 'none';
  const due = followUpDate instanceof Date ? followUpDate : new Date(followUpDate);
  if (Number.isNaN(due.getTime())) return 'none';

  const dueKey = dateKey(due);
  const todayKey = dateKey(today);
  if (dueKey === todayKey) return 'today';
  return dueKey > todayKey ? 'upcoming' : 'overdue';
}
