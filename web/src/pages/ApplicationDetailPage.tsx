import axios from 'axios';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  analyzeApplication,
  deleteApplication,
  getApplicationActivity,
  getApplication,
  updateApplication,
} from '../api/client';
import { FollowUpBadge } from '../components/FollowUpBadge';
import { StatusBadge } from '../components/StatusBadge';
import { STATUSES, humanize } from '../lib/enums';
import { appToInput } from '../lib/appToInput';
import { formatDate, formatSalary } from '../lib/format';
import type { Activity, Application, JobFitAnalysis } from '../lib/types';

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

function AnalysisList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-fg-1">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-1 text-sm text-fg-4">None identified.</p>
      ) : (
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-fg-2">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AnalysisPanel({ analysis }: { analysis: JobFitAnalysis }) {
  const scoreColor =
    analysis.score >= 75
      ? 'text-success border-success/40 bg-success/10'
      : analysis.score >= 50
        ? 'text-neon-cyan border-neon-cyan/40 bg-neon-cyan/10'
        : 'text-alert border-alert/40 bg-alert/10';

  return (
    <section className="card mt-8 p-5">
      <div className="flex items-start gap-4">
        <div
          className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full border text-xl font-bold ${scoreColor}`}
          aria-label={`Fit score ${analysis.score} out of 100`}
        >
          {analysis.score}
        </div>
        <div>
          <h2 className="text-lg font-semibold text-fg-1">AI fit analysis</h2>
          <p className="mt-1 text-sm text-fg-2">{analysis.summary}</p>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <AnalysisList title="Strengths" items={analysis.strengths} />
        <AnalysisList title="Skill gaps" items={analysis.gaps} />
        <AnalysisList title="Red flags" items={analysis.redFlags} />
        <AnalysisList title="Recommended next steps" items={analysis.nextSteps} />
      </div>
    </section>
  );
}

export function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [app, setApp] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [activity, setActivity] = useState<Activity[]>([]);

  useEffect(() => {
    if (!id) return;
    getApplication(id)
      .then(setApp)
      .catch(() => setError('Could not load this application.'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (id) getApplicationActivity(id).then(setActivity).catch(() => undefined);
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

  async function handleAnalyze() {
    if (!app) return;
    setAnalyzing(true);
    setError(null);
    try {
      setApp(await analyzeApplication(app.id));
    } catch (err) {
      const message = axios.isAxiosError(err) ? err.response?.data?.error : undefined;
      setError(message || 'Could not analyze this application. Please try again.');
    } finally {
      setAnalyzing(false);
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
          <button
            onClick={handleAnalyze}
            disabled={analyzing || !app.jobDescription}
            title={!app.jobDescription ? 'Add a job description first' : undefined}
            className="btn-primary disabled:cursor-not-allowed"
          >
            {analyzing
              ? 'Analyzing…'
              : app.analysis
                ? 'Re-analyze fit'
                : 'Analyze fit'}
          </button>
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
          Job description
        </dt>
        <dd className="mt-1 whitespace-pre-wrap text-sm text-fg-1">
          {app.jobDescription || (
            <span className="text-fg-4">
              No job description yet. Add one from the edit page to enable AI
              analysis.
            </span>
          )}
        </dd>
      </div>

      <div className="card mt-4 p-5">
        <dt className="font-mono text-[11px] uppercase tracking-wide text-fg-3">
          Notes
        </dt>
        <dd className="mt-1 whitespace-pre-wrap text-sm text-fg-1">
          {app.notes || '—'}
        </dd>
      </div>

      {app.analysis && <AnalysisPanel analysis={app.analysis} />}

      {app.analysis && app.analyzedAt && (
        <p className="mt-2 text-right text-xs text-fg-4">
          Analyzed {formatDate(app.analyzedAt)} with {app.analysisModel}
        </p>
      )}

      <section className="card mt-8 p-5">
        <h2 className="text-lg font-semibold text-fg-1">Activity</h2>
        {activity.length === 0 ? <p className="mt-2 text-sm text-fg-4">No activity yet.</p> : (
          <ol className="mt-3 space-y-3 border-l border-hairline pl-4">
            {activity.map((event) => <li key={event.id} className="text-sm text-fg-2">
              <p>{event.summary}</p><time className="text-xs text-fg-4">{formatDate(event.createdAt)}</time>
            </li>)}
          </ol>
        )}
      </section>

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
