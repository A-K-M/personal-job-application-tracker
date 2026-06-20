import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApplicationForm } from '../src/components/ApplicationForm';

describe('ApplicationForm', () => {
  it('blocks submit and shows an error when company name is empty', async () => {
    const onSubmit = vi.fn();
    render(<ApplicationForm onSubmit={onSubmit} submitLabel="Save" />);

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Company name is required')).toBeInTheDocument();
  });

  it('calls onSubmit with values when required fields are filled', async () => {
    const onSubmit = vi.fn();
    render(<ApplicationForm onSubmit={onSubmit} submitLabel="Save" />);

    await userEvent.type(screen.getByLabelText(/company name/i), 'Acme Corp');
    await userEvent.type(screen.getByLabelText(/job title/i), 'Developer');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      companyName: 'Acme Corp',
      jobTitle: 'Developer',
      status: 'SAVED',
    });
  });
});
