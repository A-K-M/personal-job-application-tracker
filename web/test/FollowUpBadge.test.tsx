import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FollowUpBadge } from '../src/components/FollowUpBadge';

describe('FollowUpBadge', () => {
  it('renders nothing when status is none', () => {
    const { container } = render(<FollowUpBadge status="none" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('shows "Overdue" for overdue', () => {
    render(<FollowUpBadge status="overdue" />);
    expect(screen.getByText('Overdue')).toBeInTheDocument();
  });

  it('shows "Due today" for today', () => {
    render(<FollowUpBadge status="today" />);
    expect(screen.getByText('Due today')).toBeInTheDocument();
  });

  it('shows "Upcoming" for upcoming', () => {
    render(<FollowUpBadge status="upcoming" />);
    expect(screen.getByText('Upcoming')).toBeInTheDocument();
  });
});
