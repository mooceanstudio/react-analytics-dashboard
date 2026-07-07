/**
 * Sparkline
 * ---------
 * A compact, axis-free trend line rendered as inline SVG (no chart library
 * needed for something this small). Draws a smooth-ish polyline plus a soft area
 * fill, scaled to the data's own min/max. Purely decorative, so it is hidden
 * from assistive tech — the numeric value and delta carry the meaning.
 *
 * @param {object} props
 * @param {number[]} props.data
 * @param {string} [props.color] stroke color (defaults to --accent)
 * @param {number} [props.width=120]
 * @param {number} [props.height=36]
 * @param {number} [props.strokeWidth=2]
 */
export default function Sparkline({
  data = [],
  color = 'var(--accent)',
  width = 120,
  height = 36,
  strokeWidth = 2,
}) {
  if (!data || data.length < 2) {
    return <svg width={width} height={height} aria-hidden="true" />;
  }

  const pad = strokeWidth;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const stepX = (width - pad * 2) / (data.length - 1);

  const points = data.map((value, i) => {
    const x = pad + i * stepX;
    const y = pad + (1 - (value - min) / span) * (height - pad * 2);
    return [x, y];
  });

  const line = points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
  const area =
    `${pad},${height - pad} ` +
    points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ') +
    ` ${(width - pad).toFixed(2)},${height - pad}`;

  const gradId = `spark-${Math.abs(hash(line))}`;
  const [lastX, lastY] = points[points.length - 1];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      style={{ display: 'block', overflow: 'visible' }}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#${gradId})`} stroke="none" />
      <polyline
        points={line}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={lastX} cy={lastY} r={strokeWidth + 0.5} fill={color} />
    </svg>
  );
}

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return h;
}
