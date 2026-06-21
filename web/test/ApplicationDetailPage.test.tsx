import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as client from '../src/api/client';
import { ApplicationDetailPage } from '../src/pages/ApplicationDetailPage';
import type { Application } from '../src/lib/types';

vi.mock('../src/api/client');

const app: Application = {
  id: 'abc',
  companyName: 'Acme Corp',
  jobTitle: 'Developer',
  status: 'APPLIED',
  jobUrl: null,
  location: 'Berlin',
  workType: null,
  employmentType: null,
  salaryMin: null,
  salaryMax: null,
  currency: null,
  appliedDate: null,
  followUpDate: null,
  contactName: null,
  contactEmail: null,
  contactPhone: null,
  contactLinkedIn: null,
  notes: null,
  createdAt: '2026-06-01T00:00:00.000Z',
  updatedAt: '2026-06-01T00:00:00.000Z',
};

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/applications/abc']}>
      <Routes>
        <Route path="/applications/:id" element={<ApplicationDetailPage />} />
        <Route path="/applications" element={<div>List page</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ApplicationDetailPage delete', () => {
  beforeEach(() => {
    vi.mocked(client.getApplication).mockResolvedValue(app);
    vi.mocked(client.getApplicationActivity).mockResolvedValue([]);
    vi.mocked(client.deleteApplication).mockResolvedValue();
  });

  it('only deletes after the user confirms', async () => {
    renderPage();
    await screen.findByRole('heading', { name: 'Acme Corp' });

    // First Delete click opens the confirmation, does not delete yet.
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(client.deleteApplication).not.toHaveBeenCalled();
    expect(
      screen.getByText('Are you sure you want to delete this application?'),
    ).toBeInTheDocument();

    // Confirm inside the dialog.
    const dialogButtons = screen.getAllByRole('button', { name: 'Delete' });
    await userEvent.click(dialogButtons[dialogButtons.length - 1]);

    await waitFor(() =>
      expect(client.deleteApplication).toHaveBeenCalledWith('abc'),
    );
  });

  it('runs and displays AI fit analysis', async () => {
    const analyzable = {
      ...app,
      jobDescription: 'We need TypeScript and Node.js.',
    };
    vi.mocked(client.getApplication).mockResolvedValue(analyzable);
    vi.mocked(client.analyzeApplication).mockResolvedValue({
      ...analyzable,
      fitScore: 84,
      analysis: {
        score: 84,
        summary: 'Strong match for the backend requirements.',
        strengths: ['Node.js'],
        gaps: ['Kubernetes'],
        redFlags: [],
        nextSteps: ['Prepare a systems-design example'],
      },
      analysisModel: 'test-model',
      analyzedAt: '2026-06-20T00:00:00.000Z',
    });

    renderPage();
    await userEvent.click(
      await screen.findByRole('button', { name: 'Analyze fit' }),
    );

    await waitFor(() =>
      expect(client.analyzeApplication).toHaveBeenCalledWith('abc'),
    );
    expect(await screen.findByLabelText('Fit score 84 out of 100')).toBeVisible();
    expect(screen.getByText('Strong match for the backend requirements.')).toBeVisible();
    expect(screen.getByText('Kubernetes')).toBeVisible();
  });
});
