import type { Application } from './types';

/** Formats a date string as e.g. "10 Jun 2026", or "—" when absent. */
export function formatDate(value?: string | null): string {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/** Renders the salary range, or "—" when no salary is set. */
export function formatSalary(app: Application): string {
  const { salaryMin, salaryMax, currency } = app;
  if (salaryMin == null && salaryMax == null) return '—';
  const cur = currency ? `${currency} ` : '';
  if (salaryMin != null && salaryMax != null) {
    return `${cur}${salaryMin.toLocaleString()} – ${salaryMax.toLocaleString()}`;
  }
  const value = (salaryMin ?? salaryMax) as number;
  return `${cur}${value.toLocaleString()}`;
}
