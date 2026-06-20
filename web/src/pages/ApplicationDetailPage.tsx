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
      <dt className="font-mono text-[11px] uppercase tracking-wide text-fg-3">
        {label}
      </dt>
      <dd className="mt-0.5 text-sm text-fg-1">{value || '—'}</dd>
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

  if (loading) return <p className="text-fg-3">Loading…</p>;
  if (error && !app)
    return <p className="card border-alert/40 p-4 text-sm text-alert">{error}</p>;
  if (!app) return null;

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/applications" className="text-sm text-neon-blue hover:underline">
        ← Back to applications
      </Link>

      <div className="mt-2 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-fg-1">{app.companyName}</h1>
          <p className="text-fg-3">{app.jobTitle}</p>
        </div>
        <div className="flex gap-2">
          <Link to={`/applications/${app.id}/edit`} className="btn-ghost">
            Edit
          </Link>
          <button onClick={() => setConfirmDelete(true)} className="btn-danger">
            Delete
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-4 card border-alert/40 p-4 text-sm text-alert">
          {error}
        </p>
      )}

      <div className="mt-6 flex items-center gap-3">
        <StatusBadge status={app.status} />
        <label className="text-sm text-fg-3">
          Change status:{' '}
          <select
            aria-label="Status"
            value={app.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="rounded-sm border border-hairline bg-white/5 px-2 py-1 text-sm text-fg-1 focus:border-neon-blue focus:outline-none [&>option]:bg-surface"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {humanize(s)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <dl className="card mt-6 grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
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
                className="text-neon-blue hover:underline"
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

      <div className="card mt-4 p-5">
        <dt className="font-mono text-[11px] uppercase tracking-wide text-fg-3">
          Notes
        </dt>
        <dd className="mt-1 whitespace-pre-wrap text-sm text-fg-1">
          {app.notes || '—'}
        </dd>
      </div>

      {confirmDelete && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="card w-full max-w-sm p-6">
            <p className="text-sm text-fg-1">
              Are you sure you want to delete this application?
            </p>
            <div className="mt-4 flex justify-end gap-3">
              <button
                onClick={() => setConfirmDelete(false)}
                className="btn-ghost"
              >
                Cancel
              </button>
              <button onClick={handleDelete} className="btn-danger">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
