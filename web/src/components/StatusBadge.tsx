import { humanize } from '../lib/enums';

const COLORS: Record<string, string> = {
  SAVED: 'bg-white/10 text-fg-2',
  APPLIED: 'bg-neon-blue/15 text-neon-blue',
  RECRUITER_CONTACTED: 'bg-neon-purple/15 text-neon-purple',
  RECRUITER_CALL: 'bg-neon-purple/15 text-neon-purple',
  TECHNICAL_INTERVIEW: 'bg-neon-cyan/15 text-neon-cyan',
  FINAL_INTERVIEW: 'bg-neon-cyan/15 text-neon-cyan',
  OFFER: 'bg-success/15 text-success',
  REJECTED: 'bg-alert/15 text-alert',
  WITHDRAWN: 'bg-neon-purple/10 text-neon-purple/80',
  GHOSTED: 'bg-white/5 text-fg-4',
};

export function StatusBadge({ status }: { status: string }) {
  const color = COLORS[status] ?? 'bg-white/10 text-fg-2';
  return <span className={`pill ${color}`}>{humanize(status)}</span>;
}
