import { describe, expect, it } from 'vitest';
import {
  formatCompact,
  formatCurrency,
  formatDate,
  formatNumber,
  formatPercent,
  formatRelativeTime,
  initials,
  titleCase,
} from '../utils/format.js';

describe('formatCompact', () => {
  it('abbreviates thousands, millions and billions', () => {
    expect(formatCompact(1234)).toBe('1.2K');
    expect(formatCompact(1_500_000)).toBe('1.5M');
    expect(formatCompact(2_000_000_000)).toBe('2B');
  });

  it('leaves small numbers untouched and trims trailing zeros', () => {
    expect(formatCompact(950)).toBe('950');
    expect(formatCompact(1000)).toBe('1K');
  });

  it('handles negatives and invalid input', () => {
    expect(formatCompact(-2400)).toBe('-2.4K');
    expect(formatCompact(NaN)).toBe('—');
    expect(formatCompact(null)).toBe('—');
  });
});

describe('formatNumber', () => {
  it('groups thousands', () => {
    expect(formatNumber(1234567)).toBe('1,234,567');
  });
  it('returns an em dash for invalid input', () => {
    expect(formatNumber(undefined)).toBe('—');
  });
});

describe('formatCurrency', () => {
  it('formats whole-dollar currency', () => {
    expect(formatCurrency(1999)).toBe('$1,999');
  });
  it('supports a compact mode with the currency symbol', () => {
    expect(formatCurrency(1_250_000, { compact: true })).toBe('$1.3M');
  });
  it('handles negative compact values', () => {
    expect(formatCurrency(-4200, { compact: true })).toBe('-$4.2K');
  });
});

describe('formatPercent', () => {
  it('treats input as a ratio by default', () => {
    expect(formatPercent(0.412)).toBe('41.2%');
  });
  it('can add an explicit sign to positive values', () => {
    expect(formatPercent(0.083, { signed: true })).toBe('+8.3%');
    expect(formatPercent(-0.027, { signed: true })).toBe('-2.7%');
  });
  it('can treat input as an already-whole percent', () => {
    expect(formatPercent(42, { asRatio: false })).toBe('42%');
  });
});

describe('formatRelativeTime', () => {
  const now = new Date('2026-07-07T12:00:00Z').getTime();
  it('formats past times', () => {
    const twoHoursAgo = now - 2 * 3600 * 1000;
    expect(formatRelativeTime(twoHoursAgo, now)).toBe('2 hours ago');
  });
  it('formats days', () => {
    const threeDaysAgo = now - 3 * 86400 * 1000;
    expect(formatRelativeTime(threeDaysAgo, now)).toBe('3 days ago');
  });
  it('returns an em dash for invalid input', () => {
    expect(formatRelativeTime('not-a-date', now)).toBe('—');
  });
});

describe('formatDate', () => {
  it('formats an ISO string into a short date', () => {
    expect(formatDate('2026-03-14T00:00:00Z')).toMatch(/Mar 1[34], 2026/);
  });
  it('returns an em dash for invalid input', () => {
    expect(formatDate('nope')).toBe('—');
  });
});

describe('titleCase', () => {
  it('capitalizes and de-snakes', () => {
    expect(titleCase('active')).toBe('Active');
    expect(titleCase('pending_review')).toBe('Pending review');
  });
  it('returns empty string for falsy input', () => {
    expect(titleCase('')).toBe('');
  });
});

describe('initials', () => {
  it('takes first and last initials', () => {
    expect(initials('Ada Lovelace')).toBe('AL');
  });
  it('handles single names', () => {
    expect(initials('Prince')).toBe('PR');
  });
  it('handles empty input', () => {
    expect(initials('')).toBe('');
  });
});
