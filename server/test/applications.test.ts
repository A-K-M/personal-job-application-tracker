import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app';

async function createApplication(overrides: Record<string, unknown> = {}) {
  return request(app)
    .post('/api/applications')
    .send({
      companyName: 'Acme Corp',
      jobTitle: 'Full Stack Developer',
      status: 'APPLIED',
      ...overrides,
    });
}

describe('POST /api/applications', () => {
  it('creates an application and returns 201 with the record', async () => {
    const res = await request(app).post('/api/applications').send({
      companyName: 'Acme Corp',
      jobTitle: 'Full Stack Developer',
      status: 'APPLIED',
    });

    expect(res.status).toBe(201);
    expect(res.body.id).toBeTruthy();
    expect(res.body.companyName).toBe('Acme Corp');
    expect(res.body.jobTitle).toBe('Full Stack Developer');
    expect(res.body.status).toBe('APPLIED');
    expect(res.body.createdAt).toBeTruthy();
  });

  it('rejects a request missing required fields with 400 and field errors', async () => {
    const res = await request(app).post('/api/applications').send({
      jobTitle: 'No Company',
    });

    expect(res.status).toBe(400);
    expect(res.body.fields.companyName).toBeTruthy();
    expect(res.body.fields.status).toBeTruthy();
  });
});

describe('error handling', () => {
  it('returns a JSON error (not HTML) for a malformed JSON body', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set('Content-Type', 'application/json')
      .send('{ not valid json');

    expect(res.status).toBe(400);
    expect(res.body.error).toBeTruthy();
  });
});

describe('GET /api/applications', () => {
  it('returns an empty array when there are no applications', async () => {
    const res = await request(app).get('/api/applications');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('returns all applications, newest first', async () => {
    await createApplication({ companyName: 'First Co' });
    await createApplication({ companyName: 'Second Co' });

    const res = await request(app).get('/api/applications');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].companyName).toBe('Second Co');
    expect(res.body[1].companyName).toBe('First Co');
  });
});
