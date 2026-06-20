import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { createApplication, listApplications } from '../api/client';
import { FollowUpBadge } from '../components/FollowUpBadge';
import { StatusBadge } from '../components/StatusBadge';
import {
  EMPLOYMENT_TYPES,
  STATUSES,
  WORK_TYPES,
  humanize,
} from '../lib/enums';
import { formatDate, formatSalary } from '../lib/format';
import { applicationsToCsv, csvToApplicationInputs } from '../lib/csv';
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
  'rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none';

export function ApplicationsListPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [location, setLocation] = useState('');
  const [debouncedLocation, setDebouncedLocation] = useState('');
  const [status, setStatus] = useState('');
  const [workType, setWorkType] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [followUp, setFollowUp] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    const timeout = window.setTimeout(
      () => setDebouncedLocation(location.trim()),
      300,
    );
    return () => window.clearTimeout(timeout);
  }, [location]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    listApplications(
      {
        search: debouncedSearch,
        location: debouncedLocation,
        status,
        workType,
        employmentType,
        followUp,
        sortBy,
      },
      controller.signal,
    )
      .then(setApps)
      .catch(() => {
        if (!controller.signal.aborted) setError('Could not load applications.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [
    debouncedSearch,
    debouncedLocation,
    status,
    workType,
    employmentType,
    followUp,
    sortBy,
    refreshKey,
  ]);

  function exportCsv() {
    const blob = new Blob([applicationsToCsv(apps)], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `job-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function importCsv(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setImporting(true);
    setError(null);
    setNotice(null);
    try {
      const inputs = csvToApplicationInputs(await file.text());
      for (const input of inputs) await createApplication(input);
      setNotice(`Imported ${inputs.length} application${inputs.length === 1 ? '' : 's'}.`);
      setRefreshKey((value) => value + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not import the CSV file.');
    } finally {
      setImporting(false);
    }
  }

  function clearFilters() {
    setSearch('');
    setLocation('');
    setStatus('');
    setWorkType('');
    setEmploymentType('');
    setFollowUp('');
    setSortBy('newest');
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Applications</h1>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInput}
            type="file"
            accept=".csv,text/csv"
            onChange={importCsv}
            className="hidden"
            aria-label="Import applications from CSV"
          />
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={importing}
            className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            {importing ? 'Importing…' : 'Import CSV'}
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={apps.length === 0}
            className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Export CSV
          </button>
          <Link
            to="/applications/new"
            className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Add Application
          </Link>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Search company, title, location, contact, notes…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${controlClass} min-w-64 flex-1`}
          aria-label="Search"
        />
        <input
          type="search"
          placeholder="Filter location…"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className={controlClass}
          aria-label="Filter by location"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={controlClass}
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
          className={controlClass}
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
          className={controlClass}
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
          value={followUp}
          onChange={(e) => setFollowUp(e.target.value)}
          className={controlClass}
          aria-label="Filter by follow-up"
        >
          <option value="">All follow-ups</option>
          <option value="scheduled">Scheduled</option>
          <option value="today">Due today</option>
          <option value="overdue">Overdue</option>
          <option value="upcoming">Upcoming</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className={controlClass}
          aria-label="Sort by"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={clearFilters}
          className="rounded px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900"
        >
          Clear filters
        </button>
      </div>

      {notice && (
        <p className="mb-4 rounded bg-green-50 px-4 py-3 text-sm text-green-700">
          {notice}
        </p>
      )}

      {loading && <p className="text-gray-500">Loading…</p>}

      {error && (
        <p className="rounded bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {!loading && !error && apps.length === 0 && (
        <div className="rounded border border-dashed border-gray-300 p-10 text-center">
          <p className="text-gray-600">No applications match.</p>
          <Link to="/applications/new" className="text-blue-600 hover:underline">
            Add an application
          </Link>
        </div>
      )}

      {!loading && !error && apps.length > 0 && (
        <div className="overflow-x-auto rounded border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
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
            <tbody className="divide-y divide-gray-100 bg-white">
              {apps.map((app) => (
                <tr key={app.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">
                    <Link
                      to={`/applications/${app.id}`}
                      className="hover:text-blue-600"
                    >
                      {app.companyName}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{app.jobTitle}</td>
                  <td className="px-4 py-3 text-gray-700">{app.location ?? '—'}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={app.status} />
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {formatDate(app.appliedDate)}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    <div className="flex items-center gap-2">
                      {formatDate(app.followUpDate)}
                      {app.followUpStatus && (
                        <FollowUpBadge status={app.followUpStatus} />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{formatSalary(app)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
