import { describe, expect, it } from 'vitest';
import {
  getKpis,
  getPlanBreakdown,
  getRevenueSeries,
  getTrafficSeries,
  getUsers,
  USER_COLUMNS,
} from '../data/mockService.js';

describe('mockService', () => {
  it('returns a stable set of users', async () => {
    const a = await getUsers();
    const b = await getUsers();
    expect(a).toHaveLength(176);
    // Deterministic seed -> identical output across calls.
    expect(a.map((u) => u.id)).toEqual(b.map((u) => u.id));
    expect(a[0]).not.toBe(b[0]); // but a fresh copy each time
  });

  it('produces valid user records', async () => {
    const users = await getUsers();
    for (const user of users.slice(0, 20)) {
      expect(user.email).toMatch(/@example\.com$/);
      expect(['Free', 'Pro', 'Business', 'Enterprise']).toContain(user.plan);
      expect(['active', 'invited', 'suspended']).toContain(user.status);
      expect(user.mrr).toBeGreaterThanOrEqual(0);
      expect(Number.isNaN(Date.parse(user.joinedAt))).toBe(false);
    }
  });

  it('returns four KPIs with the expected shape', async () => {
    const kpis = await getKpis();
    expect(kpis).toHaveLength(4);
    for (const kpi of kpis) {
      expect(kpi).toHaveProperty('label');
      expect(typeof kpi.value).toBe('number');
      expect(Array.isArray(kpi.series)).toBe(true);
      expect(kpi.series.length).toBe(12);
    }
  });

  it('returns a 12-point revenue series', async () => {
    const series = await getRevenueSeries();
    expect(series).toHaveLength(12);
    expect(series[0]).toHaveProperty('revenue');
    expect(series[0]).toHaveProperty('expenses');
    // revenue should exceed expenses in this synthetic dataset
    expect(series.at(-1).revenue).toBeGreaterThan(series.at(-1).expenses);
  });

  it('returns a 7-day traffic series', async () => {
    const series = await getTrafficSeries();
    expect(series).toHaveLength(7);
    expect(series[0]).toMatchObject({
      day: expect.any(String),
      organic: expect.any(Number),
    });
  });

  it('breaks users down by plan and totals to the user count', async () => {
    const [users, breakdown] = await Promise.all([
      getUsers(),
      getPlanBreakdown(),
    ]);
    const total = breakdown.reduce((sum, p) => sum + p.value, 0);
    expect(total).toBe(users.length);
  });

  it('exposes column metadata for the users table', () => {
    expect(USER_COLUMNS.length).toBeGreaterThan(0);
    const keys = USER_COLUMNS.map((c) => c.key);
    expect(keys).toContain('name');
    expect(keys).toContain('status');
  });
});
