import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app';

async function create(overrides: Record<string, unknown> = {}) {
  return request(app).post('/api/applications').send({
    companyName: 'Acme', jobTitle: 'Developer', status: 'APPLIED', ...overrides,
  });
}

describe('action center', () => {
  it('groups follow-ups and reports pending Gmail proposals', async () => {
    const today = new Date();
    const overdue = new Date(today); overdue.setDate(today.getDate() - 1);
    await create({ companyName: 'Due', followUpDate: today.toISOString().slice(0, 10) });
    await create({ companyName: 'Late', followUpDate: overdue.toISOString().slice(0, 10) });

    const res = await request(app).get('/api/action-center');
    expect(res.status).toBe(200);
    expect(res.body.followUps.today[0].companyName).toBe('Due');
    expect(res.body.followUps.overdue[0].companyName).toBe('Late');
    expect(res.body.pendingProposals).toBe(0);
  });

  it('records and returns an application timeline', async () => {
    const created = await create();
    const res = await request(app).get(`/api/applications/${created.body.id}/activity`);
    expect(res.status).toBe(200);
    expect(res.body[0]).toMatchObject({ type: 'APPLICATION_CREATED' });
  });
});
