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

  it('rejects salaryMin greater than salaryMax', async () => {
    const res = await createApplication({ salaryMin: 90000, salaryMax: 50000 });

    expect(res.status).toBe(400);
    expect(res.body.fields.salaryMax).toBeTruthy();
  });

  it('rejects an invalid job URL', async () => {
    const res = await createApplication({ jobUrl: 'not-a-url' });

    expect(res.status).toBe(400);
    expect(res.body.fields.jobUrl).toBeTruthy();
  });

  it('rejects an invalid contact email', async () => {
    const res = await createApplication({ contactEmail: 'nope' });

    expect(res.status).toBe(400);
    expect(res.body.fields.contactEmail).toBeTruthy();
  });
});

describe('GET /api/applications/:id', () => {
  it('returns a single application', async () => {
    const created = await createApplication({ companyName: 'Detail Co' });
    const res = await request(app).get(`/api/applications/${created.body.id}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(created.body.id);
    expect(res.body.companyName).toBe('Detail Co');
  });

  it('returns 404 for an unknown id', async () => {
    const res = await request(app).get('/api/applications/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body.error).toBeTruthy();
  });
});

describe('PUT /api/applications/:id', () => {
  it('updates an application', async () => {
    const created = await createApplication();
    const res = await request(app)
      .put(`/api/applications/${created.body.id}`)
      .send({
        companyName: 'Acme Corp',
        jobTitle: 'Senior Developer',
        status: 'OFFER',
      });

    expect(res.status).toBe(200);
    expect(res.body.jobTitle).toBe('Senior Developer');
    expect(res.body.status).toBe('OFFER');
  });

  it('returns 404 when updating an unknown id', async () => {
    const res = await request(app).put('/api/applications/nope').send({
      companyName: 'X',
      jobTitle: 'Y',
      status: 'APPLIED',
    });

    expect(res.status).toBe(404);
  });

  it('returns 400 for invalid update data', async () => {
    const created = await createApplication();
    const res = await request(app)
      .put(`/api/applications/${created.body.id}`)
      .send({ companyName: '', jobTitle: 'Y', status: 'APPLIED' });

    expect(res.status).toBe(400);
    expect(res.body.fields.companyName).toBeTruthy();
  });
});

describe('DELETE /api/applications/:id', () => {
  it('deletes an application', async () => {
    const created = await createApplication();
    const res = await request(app).delete(`/api/applications/${created.body.id}`);

    expect(res.status).toBe(204);

    const after = await request(app).get(`/api/applications/${created.body.id}`);
    expect(after.status).toBe(404);
  });

  it('returns 404 when deleting an unknown id', async () => {
    const res = await request(app).delete('/api/applications/nope');

    expect(res.status).toBe(404);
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

  it('includes a derived followUpStatus on each application', async () => {
    await createApplication();
    const res = await request(app).get('/api/applications');

    expect(res.body[0].followUpStatus).toBe('none');
  });
});

describe('GET /api/applications (search, filter, sort)', () => {
  it('searches case-insensitively across company, title, location, contact, notes', async () => {
    await createApplication({ companyName: 'Acme', jobTitle: 'Backend' });
    await createApplication({ companyName: 'Globex', jobTitle: 'Frontend' });

    const res = await request(app).get('/api/applications?search=front');

    expect(res.body).toHaveLength(1);
    expect(res.body[0].companyName).toBe('Globex');
  });

  it('filters by status', async () => {
    await createApplication({ status: 'OFFER' });
    await createApplication({ status: 'APPLIED' });

    const res = await request(app).get('/api/applications?status=OFFER');

    expect(res.body).toHaveLength(1);
    expect(res.body[0].status).toBe('OFFER');
  });

  it('filters by workType', async () => {
    await createApplication({ workType: 'REMOTE' });
    await createApplication({ workType: 'ONSITE' });

    const res = await request(app).get('/api/applications?workType=REMOTE');

    expect(res.body).toHaveLength(1);
    expect(res.body[0].workType).toBe('REMOTE');
  });

  it('filters by a partial location match', async () => {
    await createApplication({ companyName: 'Singapore Co', location: 'Singapore' });
    await createApplication({ companyName: 'London Co', location: 'London' });

    const res = await request(app).get('/api/applications?location=Singa');

    expect(res.body).toHaveLength(1);
    expect(res.body[0].companyName).toBe('Singapore Co');
  });

  it('filters applications with scheduled follow-ups', async () => {
    await createApplication({ companyName: 'Follow Co', followUpDate: '2030-01-01' });
    await createApplication({ companyName: 'No Follow Co' });

    const res = await request(app).get('/api/applications?followUp=scheduled');

    expect(res.body).toHaveLength(1);
    expect(res.body[0].companyName).toBe('Follow Co');
  });

  it('filters overdue and upcoming follow-ups', async () => {
    await createApplication({ companyName: 'Old Co', followUpDate: '2020-01-01' });
    await createApplication({ companyName: 'Future Co', followUpDate: '2030-01-01' });

    const overdue = await request(app).get('/api/applications?followUp=overdue');
    const upcoming = await request(app).get('/api/applications?followUp=upcoming');

    expect(overdue.body.map((a: { companyName: string }) => a.companyName)).toEqual([
      'Old Co',
    ]);
    expect(upcoming.body.map((a: { companyName: string }) => a.companyName)).toEqual([
      'Future Co',
    ]);
  });

  it('sorts by company name ascending', async () => {
    await createApplication({ companyName: 'Zeta' });
    await createApplication({ companyName: 'Alpha' });

    const res = await request(app).get('/api/applications?sortBy=company');

    expect(res.body[0].companyName).toBe('Alpha');
    expect(res.body[1].companyName).toBe('Zeta');
  });
});
