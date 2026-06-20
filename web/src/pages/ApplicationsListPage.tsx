import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listApplications } from '../api/client';
import { FollowUpBadge } from '../components/FollowUpBadge';
import { StatusBadge } from '../components/StatusBadge';
import {
  EMPLOYMENT_TYPES,
  STATUSES,
  WORK_TYPES,
  humanize,
} from '../lib/enums';
import { formatDate, formatSalary } from '../lib/format';
import type { Application } from '../lib/types';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'followUp', label: 'Follow-up date' },
  { value: 'company', label: 'Company name' },
  { value: 'status', label: 'Status' },
  { value: 'salary', label: 'Salary' },
];

const controlClass =
  'rounded-sm border border-hairline bg-white/5 px-3 py-2 text-sm text-fg-1 focus:border-neon-blue focus:outline-none';

export function ApplicationsListPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [workType, setWorkType] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    setLoading(true);
    listApplications({ search, status, workType, employmentType, sortBy })
      .then(setApps)
      .catch(() => setError('Could not load applications.'))
      .finally(() => setLoading(false));
  }, [search, status, workType, employmentType, sortBy]);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-fg-1">Applications</h1>
        <Link to="/applications/new" className="btn-primary">
          + Add Application
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Search company, title, location, contact, notes…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${controlClass} min-w-64 flex-1 placeholder:text-fg-4`}
          aria-label="Search"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={`${controlClass} [&>option]:bg-surface`}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {humanize(s)}
            </option>
          ))}
        </select>
        <select
          value={workType}
          onChange={(e) => setWorkType(e.target.value)}
          className={`${controlClass} [&>option]:bg-surface`}
          aria-label="Filter by work type"
        >
          <option value="">All work types</option>
          {WORK_TYPES.map((w) => (
            <option key={w} value={w}>
              {humanize(w)}
            </option>
          ))}
        </select>
        <select
          value={employmentType}
          onChange={(e) => setEmploymentType(e.target.value)}
          className={`${controlClass} [&>option]:bg-surface`}
          aria-label="Filter by employment type"
        >
          <option value="">All employment types</option>
          {EMPLOYMENT_TYPES.map((t) => (
            <option key={t} value={t}>
              {humanize(t)}
            </option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className={`${controlClass} [&>option]:bg-surface`}
          aria-label="Sort by"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {loading && <p className="text-fg-3">Loading…</p>}

      {error && (
        <p className="card border-alert/40 p-4 text-sm text-alert">{error}</p>
      )}

      {!loading && !error && apps.length === 0 && (
        <div className="card border-dashed p-10 text-center">
          <p className="text-fg-3">No applications match.</p>
          <Link
            to="/applications/new"
            className="text-neon-blue hover:underline"
          >
            Add an application
          </Link>
        </div>
      )}

      {!loading && !error && apps.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="min-w-full divide-y divide-hairline text-sm">
            <thead className="text-left font-mono text-[11px] uppercase tracking-wide text-fg-3">
              <tr>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Job title</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Applied</th>
                <th className="px-4 py-3">Follow-up</th>
                <th className="px-4 py-3">Salary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {apps.map((app) => (
                <tr key={app.id} className="hover:bg-white/[0.03]">
                  <td className="px-4 py-3 font-medium text-fg-1">
                    <Link
                      to={`/applications/${app.id}`}
                      className="hover:text-neon-blue"
                    >
                      {app.companyName}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-fg-2">{app.jobTitle}</td>
                  <td className="px-4 py-3 text-fg-2">{app.location ?? '—'}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={app.status} />
                  </td>
                  <td className="px-4 py-3 text-fg-2">
                    {formatDate(app.appliedDate)}
                  </td>
                  <td className="px-4 py-3 text-fg-2">
                    <div className="flex items-center gap-2">
                      {formatDate(app.followUpDate)}
                      {app.followUpStatus && (
                        <FollowUpBadge status={app.followUpStatus} />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-fg-2">{formatSalary(app)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
