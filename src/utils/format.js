/**
 * Formatting helpers.
 *
 * Pure, dependency-free functions used across the dashboard for numbers,
 * currency, percentages and relative time. Kept framework-agnostic so they are
 * trivially unit-testable and reusable in a real API layer.
 */

/**
 * Compact large numbers: 1234 -> "1.2K", 1_500_000 -> "1.5M".
 * @param {number} value
 * @param {number} [digits=1] maximum fraction digits
 * @returns {string}
 */
export function formatCompact(value, digits = 1) {
  if (value == null || Number.isNaN(Number(value))) return '—';
  const n = Number(value);
  const abs = Math.abs(n);
  const units = [
    { limit: 1e12, suffix: 'T' },
    { limit: 1e9, suffix: 'B' },
    { limit: 1e6, suffix: 'M' },
    { limit: 1e3, suffix: 'K' },
  ];
  for (const { limit, suffix } of units) {
    if (abs >= limit) {
      const scaled = n / limit;
      return `${trimZeros(scaled.toFixed(digits))}${suffix}`;
    }
  }
  return String(n);
}

/**
 * Group a number with thousands separators using the given locale.
 * @param {number} value
 * @param {string} [locale='en-US']
 * @returns {string}
 */
export function formatNumber(value, locale = 'en-US') {
  if (value == null || Number.isNaN(Number(value))) return '—';
  return new Intl.NumberFormat(locale).format(Number(value));
}

/**
 * Format a value as currency.
 * @param {number} value
 * @param {object} [opts]
 * @param {string} [opts.currency='USD']
 * @param {string} [opts.locale='en-US']
 * @param {boolean} [opts.compact=false]
 * @returns {string}
 */
export function formatCurrency(value, opts = {}) {
  const { currency = 'USD', locale = 'en-US', compact = false } = opts;
  if (value == null || Number.isNaN(Number(value))) return '—';
  const n = Number(value);
  if (compact) {
    const symbol = currencySymbol(currency, locale);
    return `${n < 0 ? '-' : ''}${symbol}${formatCompact(Math.abs(n))}`;
  }
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(n);
}

/**
 * Format a ratio (0.1234) or a whole percent depending on `asRatio`.
 * @param {number} value
 * @param {object} [opts]
 * @param {number} [opts.digits=1]
 * @param {boolean} [opts.asRatio=true] treat input as 0..1 ratio
 * @param {boolean} [opts.signed=false] force a leading + on positives
 * @returns {string}
 */
export function formatPercent(value, opts = {}) {
  const { digits = 1, asRatio = true, signed = false } = opts;
  if (value == null || Number.isNaN(Number(value))) return '—';
  const pct = asRatio ? Number(value) * 100 : Number(value);
  const sign = signed && pct > 0 ? '+' : '';
  return `${sign}${trimZeros(pct.toFixed(digits))}%`;
}

/**
 * Human relative time from a timestamp/date to `now`.
 * @param {Date|string|number} input
 * @param {Date|number} [now=Date.now()]
 * @returns {string}
 */
export function formatRelativeTime(input, now = Date.now()) {
  const then = input instanceof Date ? input.getTime() : new Date(input).getTime();
  if (Number.isNaN(then)) return '—';
  const nowMs = now instanceof Date ? now.getTime() : now;
  const diffSec = Math.round((then - nowMs) / 1000);
  const abs = Math.abs(diffSec);
  const steps = [
    { limit: 60, div: 1, unit: 'second' },
    { limit: 3600, div: 60, unit: 'minute' },
    { limit: 86400, div: 3600, unit: 'hour' },
    { limit: 604800, div: 86400, unit: 'day' },
    { limit: 2629800, div: 604800, unit: 'week' },
    { limit: 31557600, div: 2629800, unit: 'month' },
    { limit: Infinity, div: 31557600, unit: 'year' },
  ];
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  for (const { limit, div, unit } of steps) {
    if (abs < limit) return rtf.format(Math.round(diffSec / div), unit);
  }
  return '—';
}

/**
 * Format an ISO date as a short, readable date ("Mar 14, 2026").
 * @param {Date|string|number} input
 * @param {string} [locale='en-US']
 * @returns {string}
 */
export function formatDate(input, locale = 'en-US') {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d);
}

/** Turn "active" -> "Active", "pending_review" -> "Pending review". */
export function titleCase(value) {
  if (!value) return '';
  const spaced = String(value).replace(/[_-]+/g, ' ').trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1).toLowerCase();
}

/** Two-letter initials from a full name ("Ada Lovelace" -> "AL"). */
export function initials(name) {
  if (!name) return '';
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/* ---- internal ---- */

function trimZeros(str) {
  return str.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
}

function currencySymbol(currency, locale) {
  try {
    const parts = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
    }).formatToParts(0);
    const sym = parts.find((p) => p.type === 'currency');
    return sym ? sym.value : '$';
  } catch {
    return '$';
  }
}
