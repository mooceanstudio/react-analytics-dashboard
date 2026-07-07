import './Badge.css';
import { titleCase } from '../utils/format.js';

/** Map a subscription plan to a categorical series color. */
const PLAN_COLOR = {
  Free: 'var(--text-muted)',
  Pro: 'var(--series-1)',
  Business: 'var(--series-5)',
  Enterprise: 'var(--series-3)',
};

/**
 * Badge
 * -----
 * A small pill used for categorical labels (e.g. plan names). Uses a soft tinted
 * background derived from a series color plus a colored dot, so identity is not
 * conveyed by color alone.
 */
export default function Badge({ label, color, children }) {
  const text = label ?? children;
  const dot = color || PLAN_COLOR[text] || 'var(--series-1)';
  return (
    <span className="badge" style={{ '--badge-color': dot }}>
      <span className="badge__dot" aria-hidden="true" />
      {typeof text === 'string' ? titleCase(text) : text}
    </span>
  );
}

/**
 * StatusPill
 * ----------
 * A status indicator that always ships a dot + text label (never color alone).
 * `active` reads as good, `suspended` as critical, everything else as neutral.
 */
export function StatusPill({ status }) {
  const tone =
    status === 'active' ? 'good' : status === 'suspended' ? 'critical' : 'neutral';
  return (
    <span className={`status-pill status-pill--${tone}`}>
      <span className="status-pill__dot" aria-hidden="true" />
      {titleCase(status)}
    </span>
  );
}
