import { describe, expect, it } from 'vitest';
import {
  nextSort,
  pageInfo,
  paginate,
  searchRows,
  sortRows,
} from '../utils/table.js';

const rows = [
  { id: 1, name: 'Ada Lovelace', plan: 'Pro', mrr: 90 },
  { id: 2, name: 'Grace Hopper', plan: 'Enterprise', mrr: 499 },
  { id: 3, name: 'Álvaro Costa', plan: 'Free', mrr: 0 },
  { id: 4, name: 'Alan Turing', plan: 'Pro', mrr: 29 },
];

describe('searchRows', () => {
  it('matches case-insensitively across the given keys', () => {
    const result = searchRows(rows, 'ada', ['name', 'plan']);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
  });

  it('is accent-insensitive', () => {
    const result = searchRows(rows, 'alvaro', ['name']);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(3);
  });

  it('returns all rows for an empty query', () => {
    expect(searchRows(rows, '', ['name'])).toHaveLength(4);
  });

  it('returns an empty array when nothing matches', () => {
    expect(searchRows(rows, 'zzz', ['name'])).toHaveLength(0);
  });
});

describe('sortRows', () => {
  it('sorts numbers ascending and descending without mutating input', () => {
    const asc = sortRows(rows, 'mrr', 'asc');
    expect(asc.map((r) => r.mrr)).toEqual([0, 29, 90, 499]);
    const desc = sortRows(rows, 'mrr', 'desc');
    expect(desc.map((r) => r.mrr)).toEqual([499, 90, 29, 0]);
    // original array untouched
    expect(rows[0].id).toBe(1);
  });

  it('sorts strings alphabetically', () => {
    const asc = sortRows(rows, 'name', 'asc');
    expect(asc[0].name).toBe('Ada Lovelace');
    expect(asc[3].name).toBe('Grace Hopper');
  });

  it('returns a copy when no key is given', () => {
    const copy = sortRows(rows, null);
    expect(copy).not.toBe(rows);
    expect(copy).toEqual(rows);
  });

  it('is stable for equal keys', () => {
    const sorted = sortRows(rows, 'plan', 'asc');
    const proIds = sorted.filter((r) => r.plan === 'Pro').map((r) => r.id);
    expect(proIds).toEqual([1, 4]); // original relative order preserved
  });
});

describe('paginate', () => {
  it('returns the requested page slice', () => {
    expect(paginate(rows, 1, 2).map((r) => r.id)).toEqual([1, 2]);
    expect(paginate(rows, 2, 2).map((r) => r.id)).toEqual([3, 4]);
  });

  it('clamps out-of-range pages to the last page', () => {
    expect(paginate(rows, 99, 2).map((r) => r.id)).toEqual([3, 4]);
  });
});

describe('pageInfo', () => {
  it('computes range and navigation flags', () => {
    const info = pageInfo(4, 1, 2);
    expect(info).toMatchObject({
      page: 1,
      totalPages: 2,
      from: 1,
      to: 2,
      hasPrev: false,
      hasNext: true,
    });
  });

  it('handles an empty result set', () => {
    const info = pageInfo(0, 1, 8);
    expect(info).toMatchObject({ from: 0, to: 0, totalPages: 1, hasNext: false });
  });

  it('clamps the current page into range', () => {
    const info = pageInfo(4, 10, 2);
    expect(info.page).toBe(2);
    expect(info.hasNext).toBe(false);
  });
});

describe('nextSort', () => {
  it('cycles asc -> desc -> cleared for the same column', () => {
    const a = nextSort({ key: null, direction: 'asc' }, 'name');
    expect(a).toEqual({ key: 'name', direction: 'asc' });
    const b = nextSort(a, 'name');
    expect(b).toEqual({ key: 'name', direction: 'desc' });
    const c = nextSort(b, 'name');
    expect(c).toEqual({ key: null, direction: 'asc' });
  });

  it('starts fresh at asc when a different column is clicked', () => {
    const next = nextSort({ key: 'name', direction: 'desc' }, 'mrr');
    expect(next).toEqual({ key: 'mrr', direction: 'asc' });
  });
});
