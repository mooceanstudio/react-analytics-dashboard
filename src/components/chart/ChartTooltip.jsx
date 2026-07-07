import './ChartTooltip.css';

/**
 * ChartTooltip
 * ------------
 * A themed replacement for the default Recharts tooltip. Values are rendered
 * with an injectable formatter and each series is keyed by its own color swatch
 * so identity never relies on color alone.
 *
 * Pass as `content={<ChartTooltip formatter={fn} />}` on a Recharts <Tooltip>.
 */
export default function ChartTooltip({
  active,
  payload,
  label,
  formatter = (v) => v,
  labelFormatter = (l) => l,
}) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="chart-tooltip" role="status">
      {label != null && (
        <div className="chart-tooltip__label">{labelFormatter(label)}</div>
      )}
      <ul className="chart-tooltip__list">
        {payload.map((entry) => (
          <li key={entry.dataKey ?? entry.name} className="chart-tooltip__row">
            <span
              className="chart-tooltip__swatch"
              style={{ background: entry.color || entry.stroke || entry.fill }}
              aria-hidden="true"
            />
            <span className="chart-tooltip__name">{entry.name}</span>
            <span className="chart-tooltip__value u-tabular">
              {formatter(entry.value, entry.dataKey)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
