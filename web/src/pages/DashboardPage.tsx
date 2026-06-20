import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDashboard } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import { formatDate } from '../lib/format';
import type { Application, Dashboard } from '../lib/types';

function Card({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded border border-gray-200 bg-white p-4">
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  );
}

function FollowUpList({
  title,
  items,
  empty,
}: {
  title: string;
  items: Application[];
  empty: string;
}) {
  return (
    <div className="rounded border border-gray-200 bg-white p-4">
      <h3 className="mb-2 font-semibold text-gray-900">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-gray-400">{empty}</p>
      ) : (
        <ul className="divide-y divide-gray-100">
          {items.map((a) => (
            <li key={a.id} className="py-2 text-sm">
              <Link
                to={`/applications/${a.id}`}
                className="font-medium text-gray-900 hover:text-blue-600"
              >
                {a.companyName}
              </Link>
              <span className="text-gray-500"> — {a.jobTitle}</span>
              <span className="block text-xs text-gray-400">
                {formatDate(a.followUpDate)}
              </span>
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

  if (loading) return <p className="text-gray-500">Loading…</p>;
  if (error)
    return <p className="rounded bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>;
  if (!data) return null;

  const { totals, followUps, recent } = data;
  const interviewing =
    (totals.byStatus.TECHNICAL_INTERVIEW ?? 0) +
    (totals.byStatus.FINAL_INTERVIEW ?? 0);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <Link
          to="/applications/new"
          className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Add Application
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
        <Card label="Total" value={totals.total} />
        <Card label="Saved" value={totals.byStatus.SAVED ?? 0} />
        <Card label="Applied" value={totals.byStatus.APPLIED ?? 0} />
        <Card label="Interviewing" value={interviewing} />
        <Card label="Offers" value={totals.byStatus.OFFER ?? 0} />
        <Card label="Rejected" value={totals.byStatus.REJECTED ?? 0} />
        <Card label="Need follow-up" value={totals.needFollowUp} />
        <Card label="Overdue" value={totals.overdue} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <FollowUpList
          title="Due today"
          items={followUps.today}
          empty="Nothing due today."
        />
        <FollowUpList
          title="Overdue"
          items={followUps.overdue}
          empty="No overdue follow-ups."
        />
        <FollowUpList
          title="Upcoming"
          items={followUps.upcoming}
          empty="No upcoming follow-ups."
        />
      </div>

      <div className="mt-8">
        <h2 className="mb-3 text-lg font-semibold text-gray-900">
          Recent applications
        </h2>
        {recent.length === 0 ? (
          <p className="text-sm text-gray-400">No applications yet.</p>
        ) : (
          <ul className="divide-y divide-gray-100 rounded border border-gray-200 bg-white">
            {recent.map((a) => (
              <li
                key={a.id}
                className="flex items-center justify-between px-4 py-3 text-sm"
              >
                <Link
                  to={`/applications/${a.id}`}
                  className="font-medium text-gray-900 hover:text-blue-600"
                >
                  {a.companyName} — {a.jobTitle}
                </Link>
                <StatusBadge status={a.status} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
