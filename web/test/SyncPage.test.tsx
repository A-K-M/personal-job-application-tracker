import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as client from '../src/api/client';
import { SyncPage } from '../src/pages/SyncPage';
import type { SyncProposal, SyncStatus } from '../src/lib/types';

vi.mock('../src/api/client');

const status: SyncStatus = {
  connected: true,
  email: 'me@example.com',
  lastSyncedAt: '2026-06-20T00:00:00.000Z',
  pendingCount: 1,
};

const proposal: SyncProposal = {
  id: 'p1',
  emailType: 'confirmation',
  action: 'create',
  targetApplicationId: null,
  proposedStatus: 'APPLIED',
  company: 'Acme Corp',
  jobTitle: 'QA Engineer',
  location: null,
  confidence: 0.9,
  subject: 'Thanks for applying',
  snippet: 'We received your application',
  createdAt: '2026-06-20T00:00:00.000Z',
};

describe('SyncPage', () => {
  beforeEach(() => {
    vi.mocked(client.getEmailSyncStatus).mockResolvedValue(status);
    vi.mocked(client.listSyncProposals).mockResolvedValue([proposal]);
    vi.mocked(client.approveProposal).mockResolvedValue({} as never);
  });

  it('approves a proposal and removes it from the queue', async () => {
    render(<SyncPage />);

    await screen.findByText('Acme Corp');
    await userEvent.click(screen.getByRole('button', { name: 'Approve' }));

    await waitFor(() => expect(client.approveProposal).toHaveBeenCalledWith('p1'));
    await waitFor(() =>
      expect(screen.queryByText('Acme Corp')).not.toBeInTheDocument(),
    );
  });
});
