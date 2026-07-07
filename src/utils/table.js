/**
 * Table data helpers.
 *
 * Pure functions for the searching, sorting and pagination that power the
 * <DataTable /> component. Keeping them outside React makes the behaviour
 * deterministic and unit-testable, and lets the same logic run server-side in a
 * real API implementation.
 */

/**
 * Case-insensitive, accent-insensitive substring search across the given keys.
 * @template T
 * @param {T[]} rows
 * @param {string} query
 * @param {string[]} keys columns to match against
 * @returns {T[]}
 */
export function searchRows(rows, query, keys) {
  const q = normalize(query);
  if (!q) return rows;
  return rows.filter((row) =>
    keys.some((key) => normalize(stringify(row[key])).includes(q))
  );
}

/**
 * Immutable, stable sort by a single column.
 * Numbers sort numerically; everything else sorts as a locale string.
 * @template T
 * @param {T[]} rows
 * @param {string|null} key
 * @param {'asc'|'desc'} [direction='asc']
 * @returns {T[]} a new array
 */
export function sortRows(rows, key, direction = 'asc') {
  if (!key) return rows.slice();
  const dir = direction === 'desc' ? -1 : 1;
  // Decorate-sort-undecorate keeps the sort stable across engines.
  return rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => {
      const cmp = compareValues(a.row[key], b.row[key]);
      return cmp !== 0 ? cmp * dir : a.index - b.index;
    })
    .map((entry) => entry.row);
}

/**
 * Slice a page out of a list.
 * @template T
 * @param {T[]} rows
 * @param {number} page 1-based page number
 * @param {number} pageSize
 * @returns {T[]}
 */
export function paginate(rows, page, pageSize) {
  const size = Math.max(1, Math.floor(pageSize));
  const totalPages = Math.max(1, Math.ceil(rows.length / size));
  const safePage = clamp(Math.floor(page), 1, totalPages);
  const start = (safePage - 1) * size;
  return rows.slice(start, start + size);
}

/**
 * Compute pagination metadata for a result set.
 * @param {number} total total number of rows (post-filter)
 * @param {number} page 1-based requested page
 * @param {number} pageSize
 * @returns {{page:number,pageSize:number,totalPages:number,total:number,from:number,to:number,hasPrev:boolean,hasNext:boolean}}
 */
export function pageInfo(total, page, pageSize) {
  const size = Math.max(1, Math.floor(pageSize));
  const totalPages = Math.max(1, Math.ceil(total / size));
  const safePage = clamp(Math.floor(page), 1, totalPages);
  const from = total === 0 ? 0 : (safePage - 1) * size + 1;
  const to = Math.min(total, safePage * size);
  return {
    page: safePage,
    pageSize: size,
    totalPages,
    total,
    from,
    to,
    hasPrev: safePage > 1,
    hasNext: safePage < totalPages,
  };
}

/**
 * Toggle sort state for a header click.
 * First click -> asc, second -> desc, third -> cleared.
 * @param {{key:string|null,direction:'asc'|'desc'}} current
 * @param {string} key clicked column
 * @returns {{key:string|null,direction:'asc'|'desc'}}
 */
export function nextSort(current, key) {
  if (current.key !== key) return { key, direction: 'asc' };
  if (current.direction === 'asc') return { key, direction: 'desc' };
  return { key: null, direction: 'asc' };
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/* ---- internal ---- */

function normalize(value) {
  return stringify(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');
}

function stringify(value) {
  return value == null ? '' : String(value);
}

function compareValues(a, b) {
  if (a == null && b == null) return 0;
  if (a == null) return -1;
  if (b == null) return 1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  const na = Number(a);
  const nb = Number(b);
  if (!Number.isNaN(na) && !Number.isNaN(nb) && String(a).trim() !== '' && String(b).trim() !== '') {
    return na - nb;
  }
  return String(a).localeCompare(String(b), 'en', { sensitivity: 'base' });
}
