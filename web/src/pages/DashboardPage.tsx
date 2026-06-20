import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDashboard } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import { formatDate } from '../lib/format';
import type { Application, Dashboard } from '../lib/types';

interface StatCardProps {
  label: string;
  value: number;
  color: string;
  gradient: string;
  alert?: boolean;
}

function StatCard({ label, value, color, gradient, alert }: StatCardProps) {
  return (
    <div
      className={`card relative overflow-hidden p-4 ${alert && value > 0 ? 'border-alert/40' : ''}`}
    >
      <div className={`absolute inset-x-0 top-0 h-[3px] ${gradient}`} />
      <p className="font-mono text-[11px] uppercase tracking-wide text-fg-3">
        {label}
      </p>
      <p className={`mt-1 text-3xl font-bold ${color}`}>{value}</p>
    </div>
  );
}

function daysOverdue(date?: string | null): number {
  if (!date) return 0;
  const ms = Date.now() - new Date(date).getTime();
  return Math.max(0, Math.floor(ms / 86_400_000));
}

interface SectionProps {
  title: string;
  accent: string;
  items: Application[];
  empty: string;
  showDot?: boolean;
  showOverdue?: boolean;
}

function FollowUpSection({
  title,
  accent,
  items,
  empty,
  showDot,
  showOverdue,
}: SectionProps) {
  return (
    <div className="card p-4">
      <div className="mb-3 flex items-center gap-2">
        {showDot && (
          <span className={`pulse-dot h-2 w-2 rounded-full ${accent}`} />
        )}
        <h3 className="font-semibold text-fg-1">{title}</h3>
        <span className="ml-auto font-mono text-xs text-fg-4">
          {items.length}
        </span>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-fg-4">{empty}</p>
      ) : (
        <ul className="space-y-2">
          {items.map((a) => (
            <li
              key={a.id}
              className="rounded-sm border-l-[3px] bg-white/[0.03] p-3"
              style={{ borderColor: 'currentColor' }}
            >
              <Link
                to={`/applications/${a.id}`}
                className="text-sm font-semibold text-fg-1 hover:text-neon-blue"
              >
                {a.companyName}
              </Link>
              <span className="text-sm text-fg-3"> — {a.jobTitle}</span>
              <div className="mt-0.5 text-xs text-fg-4">
                {formatDate(a.followUpDate)}
                {showOverdue && daysOverdue(a.followUpDate) > 0 && (
                  <span className="ml-2 text-alert">
                    {daysOverdue(a.followUpDate)} days overdue
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function DashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDashboard()
      .then(setData)
      .catch(() => setError('Could not load the dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-fg-3">Loading…</p>;
  if (error)
    return (
      <p className="card border-alert/40 p-4 text-sm text-alert">{error}</p>
    );
  if (!data) return null;

  const { totals, followUps, recent } = data;
  const interviewing =
    (totals.byStatus.TECHNICAL_INTERVIEW ?? 0) +
    (totals.byStatus.FINAL_INTERVIEW ?? 0);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-fg-1">Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          label="Total"
          value={totals.total}
          color="text-fg-1"
          gradient="bg-gradient-to-r from-neon-blue to-neon-cyan"
        />
        <StatCard
          label="Saved"
          value={totals.byStatus.SAVED ?? 0}
          color="text-fg-2"
          gradient="bg-white/20"
        />
        <StatCard
          label="Applied"
          value={totals.byStatus.APPLIED ?? 0}
          color="text-neon-blue"
          gradient="bg-neon-blue"
        />
        <StatCard
          label="Interviewing"
          value={interviewing}
          color="text-neon-cyan"
          gradient="bg-neon-cyan"
        />
        <StatCard
          label="Offers"
          value={totals.byStatus.OFFER ?? 0}
          color="text-success"
          gradient="bg-success"
        />
        <StatCard
          label="Rejected"
          value={totals.byStatus.REJECTED ?? 0}
          color="text-alert"
          gradient="bg-alert"
        />
        <StatCard
          label="Follow-ups"
          value={totals.needFollowUp}
          color="text-fg-1"
          gradient="bg-gradient-to-r from-neon-blue to-neon-cyan"
        />
        <StatCard
          label="Overdue"
          value={totals.overdue}
          color="text-alert"
          gradient="bg-alert"
          alert
        />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="text-neon-cyan">
          <FollowUpSection
            title="Due Today"
            accent="bg-neon-cyan"
            items={followUps.today}
            empty="Nothing due today."
            showDot
          />
        </div>
        <div className="text-alert">
          <FollowUpSection
            title="Overdue"
            accent="bg-alert"
            items={followUps.overdue}
            empty="No overdue follow-ups."
            showOverdue
          />
        </div>
        <div className="text-neon-blue">
          <FollowUpSection
            title="Upcoming"
            accent="bg-neon-blue"
            items={followUps.upcoming}
            empty="No upcoming follow-ups."
          />
        </div>
      </div>

      <div className="mt-8">
        <h2 className="mb-3 text-lg font-semibold text-fg-1">
          Recent Applications
        </h2>
        {recent.length === 0 ? (
          <p className="text-sm text-fg-4">No applications yet.</p>
        ) : (
          <div className="card divide-y divide-hairline">
            {recent.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between px-4 py-3 text-sm"
              >
                <Link
                  to={`/applications/${a.id}`}
                  className="font-medium text-fg-1 hover:text-neon-blue"
                >
                  <span className="font-semibold">{a.companyName}</span>
                  <span className="text-fg-3"> — {a.jobTitle}</span>
                  {a.location && (
                    <span className="ml-2 text-xs text-fg-4">{a.location}</span>
                  )}
                </Link>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
