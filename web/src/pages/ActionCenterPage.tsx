import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getActionCenter } from '../api/client';
import type { ActionCenter, Application } from '../lib/types';

function Section({ title, items, empty }: { title: string; items: Application[]; empty: string }) {
  return <section className="card p-4"><h2 className="font-semibold text-fg-1">{title} <span className="text-fg-4">{items.length}</span></h2>
    {items.length ? <ul className="mt-3 space-y-2">{items.map((app) => <li key={app.id}><Link className="text-sm text-neon-blue hover:underline" to={`/applications/${app.id}`}>{app.companyName} — {app.jobTitle}</Link></li>)}</ul> : <p className="mt-3 text-sm text-fg-4">{empty}</p>}</section>;
}

export function ActionCenterPage() {
  const [data, setData] = useState<ActionCenter | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { getActionCenter().then(setData).catch(() => setError('Could not load your actions.')); }, []);
  if (error) return <p className="card border-alert/40 p-4 text-alert">{error}</p>;
  if (!data) return <p className="text-fg-3">Loading…</p>;
  return <div><div className="mb-6 flex items-center justify-between"><h1 className="text-2xl font-bold text-fg-1">Action Center</h1><Link className="btn-ghost" to="/sync">Gmail reviews: {data.pendingProposals}</Link></div>
    <div className="grid gap-4 lg:grid-cols-2"><Section title="Overdue follow-ups" items={data.followUps.overdue} empty="Nothing overdue." /><Section title="Due today" items={data.followUps.today} empty="Nothing due today." /><Section title="Stale applications" items={data.stale} empty="Nothing waiting for attention." /><Section title="Upcoming follow-ups" items={data.followUps.upcoming} empty="Nothing upcoming." /></div></div>;
}
