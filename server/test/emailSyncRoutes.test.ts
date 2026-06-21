import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { prisma } from '../src/lib/prisma';

async function pendingProposal(data: Record<string, unknown>) {
  return prisma.syncProposal.create({
    data: {
      gmailMessageId: 'g1',
      emailType: 'confirmation',
      action: 'create',
      state: 'pending',
      ...data,
    },
  });
}

describe('GET /api/email-sync/status', () => {
  it('reports not connected when there is no token', async () => {
    const res = await request(app).get('/api/email-sync/status');
    expect(res.status).toBe(200);
    expect(res.body.connected).toBe(false);
    expect(res.body.pendingCount).toBe(0);
  });
});

describe('POST /api/email-sync/run', () => {
  it('returns 400 when Gmail is not connected', async () => {
    const res = await request(app).post('/api/email-sync/run');
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/connect gmail/i);
  });
});

describe('GET /api/email-sync/proposals', () => {
  it('returns only pending proposals', async () => {
    await pendingProposal({ company: 'Acme', jobTitle: 'QA' });
    await pendingProposal({ state: 'approved', company: 'Old', jobTitle: 'X' });

    const res = await request(app).get('/api/email-sync/proposals');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].company).toBe('Acme');
  });
});

describe('POST /api/email-sync/proposals/:id/approve', () => {
  it('creates an application from a create proposal', async () => {
    const p = await pendingProposal({
      company: 'Acme Corp',
      jobTitle: 'QA Engineer',
      proposedStatus: 'APPLIED',
    });

    const res = await request(app).post(`/api/email-sync/proposals/${p.id}/approve`);

    expect(res.status).toBe(200);
    expect(res.body.companyName).toBe('Acme Corp');
    expect(res.body.status).toBe('APPLIED');

    const after = await prisma.syncProposal.findUnique({ where: { id: p.id } });
    expect(after?.state).toBe('approved');
    expect(await prisma.jobApplication.count()).toBe(1);

    const events = await prisma.applicationActivity.findMany({
      where: { applicationId: res.body.id },
    });
    expect(events.map((e) => e.type)).toContain('APPLICATION_CREATED');
  });

  it('updates an existing application from an update proposal', async () => {
    const existing = await prisma.jobApplication.create({
      data: { companyName: 'Globex', jobTitle: 'Backend', status: 'APPLIED' },
    });
    const p = await pendingProposal({
      action: 'update',
      emailType: 'interview',
      targetApplicationId: existing.id,
      proposedStatus: 'TECHNICAL_INTERVIEW',
    });

    const res = await request(app).post(`/api/email-sync/proposals/${p.id}/approve`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(existing.id);
    expect(res.body.status).toBe('TECHNICAL_INTERVIEW');

    const events = await prisma.applicationActivity.findMany({
      where: { applicationId: existing.id },
    });
    expect(events.map((e) => e.type)).toContain('STATUS_CHANGED');
  });

  it('returns 409 when the proposal was already reviewed', async () => {
    const p = await pendingProposal({
      state: 'approved',
      company: 'Acme',
      jobTitle: 'QA',
    });
    const res = await request(app).post(`/api/email-sync/proposals/${p.id}/approve`);
    expect(res.status).toBe(409);
  });
});

describe('POST /api/email-sync/proposals/:id/reject', () => {
  it('marks a proposal rejected without creating an application', async () => {
    const p = await pendingProposal({ company: 'Acme', jobTitle: 'QA' });

    const res = await request(app).post(`/api/email-sync/proposals/${p.id}/reject`);

    expect(res.status).toBe(204);
    const after = await prisma.syncProposal.findUnique({ where: { id: p.id } });
    expect(after?.state).toBe('rejected');
    expect(await prisma.jobApplication.count()).toBe(0);
  });

  it('returns 404 for an unknown proposal', async () => {
    const res = await request(app).post('/api/email-sync/proposals/nope/reject');
    expect(res.status).toBe(404);
  });
});
