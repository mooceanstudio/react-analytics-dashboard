import Card from './Card.jsx';
import Sparkline from './Sparkline.jsx';
import Icon from './Icon.jsx';
import {
  formatCurrency,
  formatNumber,
  formatPercent,
} from '../utils/format.js';
import './StatTile.css';

const FORMATTERS = {
  currency: (v) => formatCurrency(v, { compact: true }),
  number: (v) => formatNumber(v),
  percent: (v) => formatPercent(v),
  raw: (v) => String(v),
};

/**
 * Decide whether a positive delta should read as "good".
 * For most metrics up is good; for churn-like metrics down is good.
 */
function isPositiveGood(id) {
  return id !== 'churn';
}

/**
 * StatTile
 * --------
 * A single KPI: a label, a large headline value, a signed period-over-period
 * delta (color-coded good/bad with a directional arrow, never color alone), and
 * an optional sparkline. Delta is expected as a ratio (0.124 -> "+12.4%").
 *
 * @param {object} props
 * @param {string} [props.id]
 * @param {string} props.label
 * @param {number} props.value
 * @param {number} [props.delta] ratio, e.g. -0.03
 * @param {'currency'|'number'|'percent'|'raw'} [props.format='number']
 * @param {number[]} [props.series] sparkline data
 * @param {string} [props.color] sparkline color
 */
export default function StatTile({
  id,
  label,
  value,
  delta,
  format = 'number',
  series,
  color = 'var(--accent)',
}) {
  const formatValue = FORMATTERS[format] || FORMATTERS.raw;
  const hasDelta = typeof delta === 'number' && Number.isFinite(delta);
  const rising = hasDelta && delta > 0;
  const flat = hasDelta && delta === 0;
  const good = hasDelta && (isPositiveGood(id) ? delta > 0 : delta < 0);
  const tone = flat ? 'flat' : good ? 'up' : 'down';

  return (
    <Card padding="sm" className="stat-tile">
      <div className="stat-tile__row">
        <p className="stat-tile__label">{label}</p>
        {hasDelta && (
          <span
            className={`stat-tile__delta stat-tile__delta--${tone}`}
            title="vs. previous period"
          >
            {!flat && (
              <Icon name={rising ? 'arrowUp' : 'arrowDown'} size={13} strokeWidth={2.4} />
            )}
            {formatPercent(Math.abs(delta), { signed: false })}
          </span>
        )}
      </div>

      <div className="stat-tile__value u-tabular">{formatValue(value)}</div>

      {series && series.length > 1 && (
        <div className="stat-tile__spark">
          <Sparkline data={series} color={color} height={40} width={200} />
        </div>
      )}
    </Card>
  );
}

export { isPositiveGood };
