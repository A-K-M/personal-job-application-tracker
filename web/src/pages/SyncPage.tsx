import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import {
  approveProposal,
  getEmailSyncStatus,
  listSyncProposals,
  rejectProposal,
  runEmailSync,
} from '../api/client';
import { humanize } from '../lib/enums';
import { formatDate } from '../lib/format';
import type { SyncProposal, SyncStatus } from '../lib/types';

const TYPE_COLOR: Record<string, string> = {
  confirmation: 'bg-neon-blue/15 text-neon-blue',
  interview: 'bg-neon-cyan/15 text-neon-cyan',
  offer: 'bg-success/15 text-success',
  rejection: 'bg-alert/15 text-alert',
};

export function SyncPage() {
  const [status, setStatus] = useState<SyncStatus | null>(null);
  const [proposals, setProposals] = useState<SyncProposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const refresh = useCallback(async (signal?: AbortSignal) => {
    const [s, p] = await Promise.all([
      getEmailSyncStatus(signal),
      listSyncProposals(signal),
    ]);
    setStatus(s);
    setProposals(p);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    refresh(controller.signal)
      .catch(() => {
        if (!controller.signal.aborted) setError('Could not load sync status.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [refresh]);

  async function handleSync() {
    setSyncing(true);
    setError(null);
    setNotice(null);
    try {
      const result = await runEmailSync();
      setNotice(
        `Fetched ${result.fetched}, ${result.proposed} new proposal${
          result.proposed === 1 ? '' : 's'
        }, ${result.skipped} skipped.`,
      );
      if (result.errors > 0) {
        setError(
          `${result.errors} email${result.errors === 1 ? '' : 's'} failed: ${
            result.errorMessage ?? 'unknown error'
          }`,
        );
      }
      await refresh();
    } catch (err) {
      const message = axios.isAxiosError(err) ? err.response?.data?.error : undefined;
      setError(message || 'Sync failed. Please try again.');
    } finally {
      setSyncing(false);
    }
  }

  async function act(id: string, fn: (id: string) => Promise<unknown>) {
    setError(null);
    try {
      await fn(id);
      setProposals((prev) => prev.filter((p) => p.id !== id));
      setStatus((prev) =>
        prev ? { ...prev, pendingCount: Math.max(0, prev.pendingCount - 1) } : prev,
      );
    } catch {
      setError('Could not update that proposal.');
    }
  }

  if (loading) return <p className="text-fg-3">Loading…</p>;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-fg-1">Email Sync</h1>

      <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          {status?.connected ? (
            <>
              <p className="text-sm text-fg-1">
                Connected{status.email ? ` as ${status.email}` : ''}.
              </p>
              <p className="mt-0.5 text-xs text-fg-4">
                Last sync: {status.lastSyncedAt ? formatDate(status.lastSyncedAt) : 'never'} ·{' '}
                {status.pendingCount} pending
              </p>
            </>
          ) : (
            <p className="text-sm text-fg-2">
              Gmail not connected. Run{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-fg-1">
                npm run gmail:auth -w server
              </code>{' '}
              to connect.
            </p>
          )}
        </div>
        <button
          onClick={handleSync}
          disabled={syncing || !status?.connected}
          className="btn-primary"
        >
          {syncing ? 'Syncing…' : 'Sync now'}
        </button>
      </div>

      {notice && (
        <p className="mt-4 card border-success/40 p-4 text-sm text-success">
          {notice}
        </p>
      )}
      {error && (
        <p className="mt-4 card border-alert/40 p-4 text-sm text-alert">{error}</p>
      )}

      <h2 className="mb-3 mt-8 text-lg font-semibold text-fg-1">
        Review queue
      </h2>

      {proposals.length === 0 ? (
        <div className="card border-dashed p-10 text-center text-sm text-fg-3">
          Nothing to review. Run a sync to pull recent emails.
        </div>
      ) : (
        <div className="space-y-3">
          {proposals.map((p) => (
            <div key={p.id} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`pill ${TYPE_COLOR[p.emailType] ?? 'bg-white/10 text-fg-2'}`}>
                      {humanize(p.emailType)}
                    </span>
                    {p.confidence != null && (
                      <span className="font-mono text-xs text-fg-4">
                        {Math.round(p.confidence * 100)}%
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm font-semibold text-fg-1">
                    {p.company ?? 'Unknown company'}
                    {p.jobTitle && (
                      <span className="font-normal text-fg-3"> — {p.jobTitle}</span>
                    )}
                  </p>
                  {p.subject && (
                    <p className="mt-0.5 truncate text-xs text-fg-4">{p.subject}</p>
                  )}
                  <p className="mt-2 text-xs text-fg-3">
                    {p.action === 'create' ? (
                      <>Create new application{p.proposedStatus ? ` (${humanize(p.proposedStatus)})` : ''}</>
                    ) : (
                      <>Update existing → {p.proposedStatus ? humanize(p.proposedStatus) : 'status'}</>
                    )}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => act(p.id, approveProposal)}
                    className="btn-primary"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => act(p.id, rejectProposal)}
                    className="btn-ghost"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
