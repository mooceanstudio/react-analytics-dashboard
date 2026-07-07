import { ResponsiveContainer } from 'recharts';
import Card from './Card.jsx';
import './ChartPanel.css';

/**
 * ChartPanel
 * ----------
 * A Card specialised for charts. It owns the title/subtitle/actions header and
 * gives its chart child a responsive, fixed-height plotting area. When `legend`
 * items are provided it renders an accessible, text-labelled legend row above
 * the plot (identity is never color-only).
 *
 * @param {object} props
 * @param {React.ReactNode} props.title
 * @param {React.ReactNode} [props.subtitle]
 * @param {React.ReactNode} [props.actions]
 * @param {Array<{label:string,color:string}>} [props.legend]
 * @param {number} [props.height=280]
 * @param {boolean} [props.loading]
 * @param {React.ReactElement} props.children a single Recharts chart element
 */
export default function ChartPanel({
  title,
  subtitle,
  actions,
  legend,
  height = 280,
  loading = false,
  className = '',
  children,
}) {
  return (
    <Card
      title={title}
      subtitle={subtitle}
      actions={actions}
      className={`chart-panel ${className}`.trim()}
    >
      {legend && legend.length > 0 && (
        <ul className="chart-panel__legend">
          {legend.map((item) => (
            <li key={item.label} className="chart-panel__legend-item">
              <span
                className="chart-panel__legend-swatch"
                style={{ background: item.color }}
                aria-hidden="true"
              />
              {item.label}
            </li>
          ))}
        </ul>
      )}

      <div className="chart-panel__plot" style={{ height }}>
        {loading ? (
          <div className="chart-panel__skeleton" aria-hidden="true" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {children}
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}
