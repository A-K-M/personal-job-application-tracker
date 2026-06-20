import { humanize } from '../lib/enums';

const COLORS: Record<string, string> = {
  SAVED: 'bg-gray-100 text-gray-700',
  APPLIED: 'bg-blue-100 text-blue-700',
  RECRUITER_CONTACTED: 'bg-indigo-100 text-indigo-700',
  RECRUITER_CALL: 'bg-indigo-100 text-indigo-700',
  TECHNICAL_INTERVIEW: 'bg-purple-100 text-purple-700',
  FINAL_INTERVIEW: 'bg-purple-100 text-purple-700',
  OFFER: 'bg-green-100 text-green-700',
  REJECTED: 'bg-red-100 text-red-700',
  WITHDRAWN: 'bg-amber-100 text-amber-700',
  GHOSTED: 'bg-gray-100 text-gray-500',
};

export function StatusBadge({ status }: { status: string }) {
  const color = COLORS[status] ?? 'bg-gray-100 text-gray-700';
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${color}`}
    >
      {humanize(status)}
    </span>
  );
}
