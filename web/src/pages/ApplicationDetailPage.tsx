import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  deleteApplication,
  getApplication,
  updateApplication,
} from '../api/client';
import { FollowUpBadge } from '../components/FollowUpBadge';
import { StatusBadge } from '../components/StatusBadge';
import { STATUSES, humanize } from '../lib/enums';
import { appToInput } from '../lib/appToInput';
import { formatDate, formatSalary } from '../lib/format';
import type { Application } from '../lib/types';

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs uppercase text-gray-500">{label}</dt>
      <dd className="mt-0.5 text-sm text-gray-900">{value || '—'}</dd>
    </div>
  );
}

export function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [app, setApp] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!id) return;
    getApplication(id)
      .then(setApp)
      .catch(() => setError('Could not load this application.'))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleStatusChange(status: string) {
    if (!app) return;
    setError(null);
    const previous = app;
    setApp({ ...app, status });
    try {
      const updated = await updateApplication(app.id, {
        ...appToInput(app),
        status,
      });
      setApp(updated);
    } catch {
      setApp(previous);
      setError('Could not update status.');
    }
  }

  async function handleDelete() {
    if (!app) return;
    try {
      await deleteApplication(app.id);
      navigate('/applications');
    } catch {
      setError('Could not delete this application.');
    }
  }

  if (loading) return <p className="text-gray-500">Loading…</p>;
  if (error && !app)
    return <p className="rounded bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>;
  if (!app) return null;

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/applications" className="text-sm text-blue-600 hover:underline">
        ← Back to applications
      </Link>

      <div className="mt-2 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{app.companyName}</h1>
          <p className="text-gray-600">{app.jobTitle}</p>
        </div>
        <div className="flex gap-2">
          <Link
            to={`/applications/${app.id}/edit`}
            className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Edit
          </Link>
          <button
            onClick={() => setConfirmDelete(true)}
            className="rounded border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-6 flex items-center gap-3">
        <StatusBadge status={app.status} />
        <label className="text-sm text-gray-600">
          Change status:{' '}
          <select
            aria-label="Status"
            value={app.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="rounded border border-gray-300 px-2 py-1 text-sm"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {humanize(s)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Location" value={app.location} />
        <Field
          label="Work type"
          value={app.workType ? humanize(app.workType) : ''}
        />
        <Field
          label="Employment type"
          value={app.employmentType ? humanize(app.employmentType) : ''}
        />
        <Field label="Salary" value={formatSalary(app)} />
        <Field label="Applied date" value={formatDate(app.appliedDate)} />
        <Field
          label="Follow-up date"
          value={
            <span className="flex items-center gap-2">
              {formatDate(app.followUpDate)}
              {app.followUpStatus && <FollowUpBadge status={app.followUpStatus} />}
            </span>
          }
        />
        <Field
          label="Job URL"
          value={
            app.jobUrl ? (
              <a
                href={app.jobUrl}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 hover:underline"
              >
                {app.jobUrl}
              </a>
            ) : null
          }
        />
        <Field label="Contact name" value={app.contactName} />
        <Field label="Contact email" value={app.contactEmail} />
        <Field label="Contact phone" value={app.contactPhone} />
        <Field label="Contact LinkedIn" value={app.contactLinkedIn} />
      </dl>

      <div className="mt-6">
        <dt className="text-xs uppercase text-gray-500">Notes</dt>
        <dd className="mt-1 whitespace-pre-wrap text-sm text-gray-900">
          {app.notes || '—'}
        </dd>
      </div>

      {confirmDelete && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/30">
          <div className="w-full max-w-sm rounded bg-white p-6 shadow-lg">
            <p className="text-sm text-gray-900">
              Are you sure you want to delete this application?
            </p>
            <div className="mt-4 flex justify-end gap-3">
              <button
                onClick={() => setConfirmDelete(false)}
                className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
