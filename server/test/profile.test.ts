import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app';

describe('/api/profile', () => {
  it('returns an empty profile before one is saved', async () => {
    const res = await request(app).get('/api/profile');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: 1, resumeText: null, skills: null });
    expect(res.body.updatedAt).toBeNull();
  });

  it('creates and subsequently updates the single profile', async () => {
    const created = await request(app).put('/api/profile').send({
      resumeText: 'Backend engineer with five years of experience.',
      skills: 'TypeScript, Node.js, PostgreSQL',
      targetRoles: 'Senior Backend Engineer',
      targetSalary: 'SGD 120,000+',
      dealBreakers: 'No permanent onsite requirement',
    });

    expect(created.status).toBe(200);
    expect(created.body.skills).toContain('TypeScript');

    const updated = await request(app).put('/api/profile').send({
      skills: 'TypeScript, Node.js, AI APIs',
    });
    expect(updated.body.skills).toContain('AI APIs');
    expect(updated.body.resumeText).toBeNull();

    const fetched = await request(app).get('/api/profile');
    expect(fetched.body).toMatchObject(updated.body);
  });

  it('rejects an oversized target salary', async () => {
    const res = await request(app)
      .put('/api/profile')
      .send({ targetSalary: 'x'.repeat(501) });

    expect(res.status).toBe(400);
    expect(res.body.fields.targetSalary).toBeTruthy();
  });
});
