import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import StatTile, { isPositiveGood } from '../components/StatTile.jsx';

describe('StatTile', () => {
  it('renders label and a compact currency value', () => {
    render(
      <StatTile
        id="revenue"
        label="Monthly recurring revenue"
        value={1_250_000}
        delta={0.124}
        format="currency"
      />
    );
    expect(screen.getByText('Monthly recurring revenue')).toBeInTheDocument();
    expect(screen.getByText('$1.3M')).toBeInTheDocument();
    expect(screen.getByText('12.4%')).toBeInTheDocument();
  });

  it('marks a rising revenue delta as good (up tone)', () => {
    const { container } = render(
      <StatTile id="revenue" label="Revenue" value={100} delta={0.1} format="number" />
    );
    expect(container.querySelector('.stat-tile__delta--up')).toBeTruthy();
  });

  it('treats a rising churn delta as bad (down tone)', () => {
    const { container } = render(
      <StatTile id="churn" label="Churn" value={0.03} delta={0.02} format="percent" />
    );
    // churn going up is bad, so the tone must be the negative one
    expect(container.querySelector('.stat-tile__delta--down')).toBeTruthy();
  });

  it('omits the delta chip when no delta is supplied', () => {
    const { container } = render(
      <StatTile label="Sessions" value={42} format="number" />
    );
    expect(container.querySelector('.stat-tile__delta')).toBeNull();
  });

  it('renders a sparkline when a series is provided', () => {
    const { container } = render(
      <StatTile
        label="Users"
        value={100}
        format="number"
        series={[1, 5, 3, 8, 6, 9]}
      />
    );
    expect(container.querySelector('.stat-tile__spark svg')).toBeTruthy();
  });
});

describe('isPositiveGood', () => {
  it('is true for growth metrics and false for churn', () => {
    expect(isPositiveGood('revenue')).toBe(true);
    expect(isPositiveGood('churn')).toBe(false);
  });
});
