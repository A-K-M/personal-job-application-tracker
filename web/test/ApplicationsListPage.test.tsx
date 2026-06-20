import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { listApplications } from '../src/api/client';
import { ApplicationsListPage } from '../src/pages/ApplicationsListPage';

vi.mock('../src/api/client', () => ({
  createApplication: vi.fn(),
  listApplications: vi.fn().mockResolvedValue([]),
}));

describe('ApplicationsListPage filters', () => {
  beforeEach(() => {
    vi.mocked(listApplications).mockClear();
  });

  it('sends debounced location and follow-up filters to the API', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ApplicationsListPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText('Filter by location'), 'Singapore');
    await user.selectOptions(screen.getByLabelText('Filter by follow-up'), 'overdue');

    await waitFor(
      () =>
        expect(listApplications).toHaveBeenLastCalledWith(
          expect.objectContaining({ location: 'Singapore', followUp: 'overdue' }),
          expect.any(AbortSignal),
        ),
      { timeout: 1000 },
    );
  });
});
