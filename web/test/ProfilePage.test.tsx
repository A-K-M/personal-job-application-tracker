import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getProfile, updateProfile } from '../src/api/client';
import { ProfilePage } from '../src/pages/ProfilePage';

vi.mock('../src/api/client', () => ({
  getProfile: vi.fn(),
  updateProfile: vi.fn(),
}));

const emptyProfile = {
  id: 1,
  resumeText: null,
  skills: null,
  targetRoles: null,
  targetSalary: null,
  dealBreakers: null,
  updatedAt: null,
};

describe('ProfilePage', () => {
  beforeEach(() => {
    vi.mocked(getProfile).mockResolvedValue(emptyProfile);
    vi.mocked(updateProfile).mockImplementation(async (input) => ({
      ...emptyProfile,
      ...input,
      updatedAt: '2026-06-20T00:00:00.000Z',
    }));
  });

  it('loads and saves profile context', async () => {
    const user = userEvent.setup();
    render(<ProfilePage />);

    await user.type(await screen.findByLabelText('Skills'), 'TypeScript, Node.js');
    await user.type(screen.getByLabelText('Target roles'), 'Backend Engineer');
    await user.click(screen.getByRole('button', { name: 'Save profile' }));

    await waitFor(() =>
      expect(updateProfile).toHaveBeenCalledWith(
        expect.objectContaining({
          skills: 'TypeScript, Node.js',
          targetRoles: 'Backend Engineer',
          resumeText: null,
        }),
      ),
    );
    expect(await screen.findByText(/Profile saved/)).toBeInTheDocument();
  });
});
