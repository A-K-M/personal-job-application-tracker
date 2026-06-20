export type FollowUpStatus = 'none' | 'upcoming' | 'today' | 'overdue';

const CONFIG: Record<
  Exclude<FollowUpStatus, 'none'>,
  { label: string; className: string }
> = {
  overdue: { label: 'Overdue', className: 'bg-alert/15 text-alert' },
  today: { label: 'Due today', className: 'bg-neon-cyan/15 text-neon-cyan' },
  upcoming: { label: 'Upcoming', className: 'bg-neon-blue/15 text-neon-blue' },
};

export function FollowUpBadge({ status }: { status: FollowUpStatus }) {
  if (status === 'none') return null;
  const { label, className } = CONFIG[status];
  return <span className={`pill ${className}`}>{label}</span>;
}
