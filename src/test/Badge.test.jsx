import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import Badge, { StatusPill } from '../components/Badge.jsx';

describe('Badge', () => {
  it('renders a title-cased label', () => {
    render(<Badge label="enterprise" />);
    expect(screen.getByText('Enterprise')).toBeInTheDocument();
  });
});

describe('StatusPill', () => {
  it('applies the good tone for active users', () => {
    const { container } = render(<StatusPill status="active" />);
    expect(container.querySelector('.status-pill--good')).toBeTruthy();
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('applies the critical tone for suspended users', () => {
    const { container } = render(<StatusPill status="suspended" />);
    expect(container.querySelector('.status-pill--critical')).toBeTruthy();
  });

  it('applies a neutral tone for other statuses', () => {
    const { container } = render(<StatusPill status="invited" />);
    expect(container.querySelector('.status-pill--neutral')).toBeTruthy();
  });
});
