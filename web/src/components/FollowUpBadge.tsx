export type FollowUpStatus = 'none' | 'upcoming' | 'today' | 'overdue';

const CONFIG: Record<
  Exclude<FollowUpStatus, 'none'>,
  { label: string; className: string }
> = {
  overdue: { label: 'Overdue', className: 'bg-red-100 text-red-700' },
  today: { label: 'Due today', className: 'bg-amber-100 text-amber-700' },
  upcoming: { label: 'Upcoming', className: 'bg-blue-100 text-blue-700' },
};

export function FollowUpBadge({ status }: { status: FollowUpStatus }) {
  if (status === 'none') return null;
  const { label, className } = CONFIG[status];
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}
    >
      {label}
    </span>
  );
}
