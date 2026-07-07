/**
 * Shared chart theme
 * ------------------
 * Constants and helpers used by every Recharts chart so they read as one
 * system. Colors are expressed as CSS custom properties, which resolve
 * correctly inside SVG `fill`/`stroke` and therefore theme automatically.
 */

/** Fixed categorical order — assigned by slot, never cycled. */
export const SERIES = [
  'var(--series-1)',
  'var(--series-2)',
  'var(--series-3)',
  'var(--series-4)',
  'var(--series-5)',
  'var(--series-6)',
  'var(--series-7)',
  'var(--series-8)',
];

export const GRID = 'var(--gridline)';
export const AXIS = 'var(--text-muted)';

/** Shared axis styling props. */
export const axisProps = {
  stroke: 'var(--border-strong)',
  tick: { fill: 'var(--text-muted)', fontSize: 12 },
  tickLine: false,
  axisLine: false,
};

/** Margin used by cartesian charts so labels never clip. */
export const chartMargin = { top: 8, right: 12, bottom: 4, left: 4 };
