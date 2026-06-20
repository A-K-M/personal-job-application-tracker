import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { runJobFitAnalysis } from '../src/lib/ai';
import { app } from '../src/app';

vi.mock('../src/lib/ai', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/lib/ai')>();
  return {
    ...actual,
    getAiModel: () => 'test-model',
    runJobFitAnalysis: vi.fn(),
  };
});

const analysis = {
  score: 82,
  summary: 'Strong backend fit with one infrastructure gap.',
  strengths: ['TypeScript experience', 'Node.js experience'],
  gaps: ['No Kubernetes evidence'],
  redFlags: [],
  nextSteps: ['Prepare a distributed-systems example'],
};

async function createApplication(jobDescription?: string) {
  return request(app).post('/api/applications').send({
    companyName: 'Acme',
    jobTitle: 'Backend Engineer',
    status: 'SAVED',
    jobDescription,
  });
}

describe('POST /api/applications/:id/analyze', () => {
  beforeEach(() => {
    vi.mocked(runJobFitAnalysis).mockReset();
    vi.mocked(runJobFitAnalysis).mockResolvedValue(analysis);
  });

  it('requires a job description', async () => {
    const created = await createApplication();
    const res = await request(app).post(
      `/api/applications/${created.body.id}/analyze`,
    );

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/job description/i);
  });

  it('requires candidate profile context', async () => {
    const created = await createApplication('We need TypeScript and Node.js.');
    const res = await request(app).post(
      `/api/applications/${created.body.id}/analyze`,
    );

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/AI profile/i);
  });

  it('persists and returns structured analysis', async () => {
    await request(app).put('/api/profile').send({ skills: 'TypeScript, Node.js' });
    const created = await createApplication('We need TypeScript and Kubernetes.');

    const res = await request(app).post(
      `/api/applications/${created.body.id}/analyze`,
    );

    expect(res.status).toBe(200);
    expect(res.body.fitScore).toBe(82);
    expect(res.body.analysis).toEqual(analysis);
    expect(res.body.analysisModel).toBe('test-model');
    expect(res.body.analyzedAt).toBeTruthy();

    const fetched = await request(app).get(`/api/applications/${created.body.id}`);
    expect(fetched.body.analysis).toEqual(analysis);
  });

  it('clears stale analysis when the job description changes', async () => {
    await request(app).put('/api/profile').send({ skills: 'TypeScript' });
    const created = await createApplication('Original description');
    const analyzed = await request(app).post(
      `/api/applications/${created.body.id}/analyze`,
    );

    const updated = await request(app)
      .put(`/api/applications/${created.body.id}`)
      .send({
        companyName: 'Acme',
        jobTitle: 'Backend Engineer',
        status: 'SAVED',
        jobDescription: 'Changed description',
      });

    expect(analyzed.body.fitScore).toBe(82);
    expect(updated.body.fitScore).toBeNull();
    expect(updated.body.analysis).toBeNull();
  });
});
