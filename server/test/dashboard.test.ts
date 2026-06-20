import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app';

function isoDay(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

async function create(overrides: Record<string, unknown>) {
  return request(app)
    .post('/api/applications')
    .send({ companyName: 'Co', jobTitle: 'Dev', status: 'APPLIED', ...overrides });
}

describe('GET /api/dashboard', () => {
  beforeEach(async () => {
    await create({ companyName: 'Today Co', followUpDate: isoDay(0) });
    await create({
      companyName: 'Overdue Co',
      status: 'OFFER',
      followUpDate: isoDay(-2),
    });
    await create({ companyName: 'Upcoming Co', followUpDate: isoDay(3) });
    await create({ companyName: 'No Follow Co', status: 'SAVED' });
  });

  it('returns total and per-status counts', async () => {
    const res = await request(app).get('/api/dashboard');

    expect(res.status).toBe(200);
    expect(res.body.totals.total).toBe(4);
    expect(res.body.totals.byStatus.APPLIED).toBe(2);
    expect(res.body.totals.byStatus.OFFER).toBe(1);
    expect(res.body.totals.byStatus.SAVED).toBe(1);
  });

  it('buckets follow-ups into today, overdue, and upcoming', async () => {
    const res = await request(app).get('/api/dashboard');

    expect(res.body.followUps.today).toHaveLength(1);
    expect(res.body.followUps.today[0].companyName).toBe('Today Co');
    expect(res.body.followUps.overdue).toHaveLength(1);
    expect(res.body.followUps.overdue[0].companyName).toBe('Overdue Co');
    expect(res.body.followUps.upcoming).toHaveLength(1);
    expect(res.body.followUps.upcoming[0].companyName).toBe('Upcoming Co');
  });

  it('reports needFollowUp (today + upcoming) and overdue totals', async () => {
    const res = await request(app).get('/api/dashboard');

    expect(res.body.totals.needFollowUp).toBe(2);
    expect(res.body.totals.overdue).toBe(1);
  });

  it('returns recent applications, newest first', async () => {
    const res = await request(app).get('/api/dashboard');

    expect(res.body.recent.length).toBeGreaterThan(0);
    expect(res.body.recent[0].companyName).toBe('No Follow Co');
  });
});
