import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import StatTile from '../components/StatTile.jsx';
import ChartPanel from '../components/ChartPanel.jsx';
import Card from '../components/Card.jsx';
import ChartTooltip from '../components/chart/ChartTooltip.jsx';
import { SERIES, axisProps, chartMargin, GRID } from '../components/chart/chartTheme.js';
import useAsync from '../hooks/useAsync.js';
import {
  getKpis,
  getPlanBreakdown,
  getRevenueSeries,
  getTrafficSeries,
} from '../data/mockService.js';
import { formatCompact, formatCurrency, formatNumber } from '../utils/format.js';
import './Overview.css';

const KPI_COLORS = {
  revenue: 'var(--series-1)',
  users: 'var(--series-2)',
  conversion: 'var(--series-5)',
  churn: 'var(--series-6)',
};

export default function Overview() {
  const kpis = useAsync(getKpis, []);
  const revenue = useAsync(getRevenueSeries, []);
  const traffic = useAsync(getTrafficSeries, []);
  const plans = useAsync(getPlanBreakdown, []);

  return (
    <div className="page overview">
      {/* KPI row */}
      <section className="overview__kpis" aria-label="Key metrics">
        {kpis.loading || !kpis.data
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} padding="sm" className="overview__kpi-skeleton">
                <div className="skeleton skeleton--line" />
                <div className="skeleton skeleton--value" />
                <div className="skeleton skeleton--spark" />
              </Card>
            ))
          : kpis.data.map((kpi) => (
              <StatTile
                key={kpi.id}
                id={kpi.id}
                label={kpi.label}
                value={kpi.value}
                delta={kpi.delta}
                format={kpi.format}
                series={kpi.series}
                color={KPI_COLORS[kpi.id]}
              />
            ))}
      </section>

      {/* Revenue vs expenses */}
      <div className="overview__grid">
        <ChartPanel
          title="Revenue vs. expenses"
          subtitle="Last 12 months"
          className="overview__area"
          height={300}
          loading={revenue.loading}
          legend={[
            { label: 'Revenue', color: SERIES[0] },
            { label: 'Expenses', color: SERIES[7] },
          ]}
        >
          <AreaChart data={revenue.data || []} margin={chartMargin}>
            <defs>
              <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={SERIES[0]} stopOpacity={0.28} />
                <stop offset="100%" stopColor={SERIES[0]} stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="fillExpenses" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={SERIES[7]} stopOpacity={0.22} />
                <stop offset="100%" stopColor={SERIES[7]} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={GRID} vertical={false} />
            <XAxis dataKey="month" {...axisProps} />
            <YAxis
              {...axisProps}
              width={48}
              tickFormatter={(v) => formatCurrency(v, { compact: true })}
            />
            <Tooltip
              cursor={{ stroke: 'var(--border-strong)', strokeWidth: 1 }}
              content={
                <ChartTooltip formatter={(v) => formatCurrency(v)} />
              }
            />
            <Area
              type="monotone"
              dataKey="revenue"
              name="Revenue"
              stroke={SERIES[0]}
              strokeWidth={2}
              fill="url(#fillRevenue)"
              activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--surface-1)' }}
            />
            <Area
              type="monotone"
              dataKey="expenses"
              name="Expenses"
              stroke={SERIES[7]}
              strokeWidth={2}
              fill="url(#fillExpenses)"
              activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--surface-1)' }}
            />
          </AreaChart>
        </ChartPanel>

        {/* Plan breakdown donut */}
        <ChartPanel
          title="Users by plan"
          subtitle="Current distribution"
          className="overview__donut"
          height={300}
          loading={plans.loading}
          legend={(plans.data || []).map((d, i) => ({
            label: d.name,
            color: SERIES[i % SERIES.length],
          }))}
        >
          <PieChart>
            <Tooltip
              content={
                <ChartTooltip formatter={(v) => `${formatNumber(v)} users`} />
              }
            />
            <Pie
              data={plans.data || []}
              dataKey="value"
              nameKey="name"
              innerRadius="58%"
              outerRadius="86%"
              paddingAngle={2}
              stroke="var(--surface-1)"
              strokeWidth={2}
            >
              {(plans.data || []).map((entry, i) => (
                <Cell key={entry.name} fill={SERIES[i % SERIES.length]} />
              ))}
            </Pie>
          </PieChart>
        </ChartPanel>
      </div>

      {/* Traffic by channel */}
      <ChartPanel
        title="Traffic by channel"
        subtitle="Sessions this week"
        height={300}
        loading={traffic.loading}
        legend={[
          { label: 'Organic', color: SERIES[0] },
          { label: 'Referral', color: SERIES[1] },
          { label: 'Social', color: SERIES[4] },
          { label: 'Paid', color: SERIES[2] },
        ]}
      >
        <BarChart data={traffic.data || []} margin={chartMargin} barCategoryGap="26%">
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="day" {...axisProps} />
          <YAxis
            {...axisProps}
            width={40}
            tickFormatter={(v) => formatCompact(v)}
          />
          <Tooltip
            cursor={{ fill: 'var(--surface-hover)' }}
            content={<ChartTooltip formatter={(v) => formatNumber(v)} />}
          />
          <Bar dataKey="organic" name="Organic" stackId="t" fill={SERIES[0]} radius={[0, 0, 0, 0]} />
          <Bar dataKey="referral" name="Referral" stackId="t" fill={SERIES[1]} />
          <Bar dataKey="social" name="Social" stackId="t" fill={SERIES[4]} />
          <Bar dataKey="paid" name="Paid" stackId="t" fill={SERIES[2]} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ChartPanel>

      {/* Active users line */}
      <ChartPanel
        title="Revenue momentum"
        subtitle="Monthly recurring revenue trend"
        height={260}
        loading={revenue.loading}
      >
        <LineChart data={revenue.data || []} margin={chartMargin}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="month" {...axisProps} />
          <YAxis
            {...axisProps}
            width={48}
            tickFormatter={(v) => formatCurrency(v, { compact: true })}
          />
          <Tooltip
            cursor={{ stroke: 'var(--border-strong)', strokeWidth: 1 }}
            content={<ChartTooltip formatter={(v) => formatCurrency(v)} />}
          />
          <Line
            type="monotone"
            dataKey="revenue"
            name="Revenue"
            stroke={SERIES[4]}
            strokeWidth={2.4}
            dot={false}
            activeDot={{ r: 5, strokeWidth: 2, stroke: 'var(--surface-1)' }}
          />
        </LineChart>
      </ChartPanel>
    </div>
  );
}
