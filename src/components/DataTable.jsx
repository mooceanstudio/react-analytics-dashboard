import { useEffect, useId, useMemo, useState } from 'react';
import Icon from './Icon.jsx';
import Avatar from './Avatar.jsx';
import Badge, { StatusPill } from './Badge.jsx';
import {
  nextSort,
  pageInfo,
  paginate,
  searchRows,
  sortRows,
} from '../utils/table.js';
import {
  formatCurrency,
  formatNumber,
  formatRelativeTime,
} from '../utils/format.js';
import './DataTable.css';

const PAGE_SIZES = [8, 12, 25];

/** Render a single cell according to its column's declared type. */
function renderCell(row, column) {
  const value = row[column.key];
  switch (column.type) {
    case 'user':
      return (
        <div className="data-table__user">
          <Avatar name={row.name} />
          <div className="data-table__user-text">
            <span className="data-table__user-name">{row.name}</span>
            <span className="data-table__user-email">{row.email}</span>
          </div>
        </div>
      );
    case 'badge':
      return <Badge label={value} />;
    case 'status':
      return <StatusPill status={value} />;
    case 'currency':
      return <span className="u-tabular">{formatCurrency(value)}</span>;
    case 'number':
      return <span className="u-tabular">{formatNumber(value)}</span>;
    case 'relative':
      return (
        <span className="u-tabular" title={new Date(value).toLocaleString()}>
          {formatRelativeTime(value)}
        </span>
      );
    default:
      return value;
  }
}

/**
 * DataTable
 * ---------
 * A reusable, fully client-side data grid with debounced search, tri-state
 * column sorting and pagination. All data transforms come from pure helpers in
 * utils/table.js, so the heavy lifting is unit-tested independently of React.
 *
 * @param {object} props
 * @param {Array<object>} props.columns column descriptors (see mockService)
 * @param {Array<object>} props.data rows
 * @param {string} [props.searchPlaceholder]
 * @param {number} [props.initialPageSize=8]
 * @param {(row:object)=>string} [props.rowKey] unique key extractor
 * @param {React.ReactNode} [props.toolbar] extra controls beside the search box
 */
export default function DataTable({
  columns,
  data,
  searchPlaceholder = 'Search…',
  initialPageSize = 8,
  rowKey = (row) => row.id,
  toolbar,
}) {
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [sort, setSort] = useState({ key: null, direction: 'asc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const searchId = useId();

  const searchKeys = useMemo(
    () => columns.filter((c) => c.searchable).map((c) => c.key),
    [columns]
  );

  // Debounce the search input so we don't re-filter on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 180);
    return () => clearTimeout(t);
  }, [query]);

  // Reset to the first page whenever the result set changes shape.
  useEffect(() => {
    setPage(1);
  }, [debounced, pageSize, sort.key, sort.direction]);

  const filtered = useMemo(
    () => searchRows(data, debounced, searchKeys),
    [data, debounced, searchKeys]
  );
  const sorted = useMemo(
    () => sortRows(filtered, sort.key, sort.direction),
    [filtered, sort.key, sort.direction]
  );
  const info = pageInfo(sorted.length, page, pageSize);
  const rows = useMemo(
    () => paginate(sorted, info.page, info.pageSize),
    [sorted, info.page, info.pageSize]
  );

  const handleSort = (column) => {
    if (!column.sortable) return;
    setSort((prev) => nextSort(prev, column.key));
  };

  const ariaSort = (column) => {
    if (sort.key !== column.key) return 'none';
    return sort.direction === 'asc' ? 'ascending' : 'descending';
  };

  return (
    <div className="data-table">
      <div className="data-table__toolbar">
        <div className="data-table__search">
          <Icon name="search" size={17} />
          <input
            id={searchId}
            type="search"
            className="data-table__search-input"
            placeholder={searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search table"
          />
        </div>
        {toolbar}
      </div>

      <div className="data-table__scroll" role="region" aria-label="Data table" tabIndex={0}>
        <table className="data-table__table">
          <thead>
            <tr>
              {columns.map((column) => {
                const active = sort.key === column.key;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={ariaSort(column)}
                    className={[
                      column.align === 'right' ? 'is-right' : '',
                      column.sortable ? 'is-sortable' : '',
                    ]
                      .join(' ')
                      .trim()}
                  >
                    {column.sortable ? (
                      <button
                        type="button"
                        className="data-table__sort"
                        onClick={() => handleSort(column)}
                      >
                        <span>{column.label}</span>
                        <span
                          className={`data-table__sort-icon ${active ? 'is-active' : ''}`}
                        >
                          <Icon
                            name={
                              active && sort.direction === 'desc'
                                ? 'chevronDown'
                                : 'chevronUp'
                            }
                            size={14}
                            strokeWidth={2.4}
                          />
                        </span>
                      </button>
                    ) : (
                      <span>{column.label}</span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="data-table__empty">
                  <p className="data-table__empty-title">No matching records</p>
                  <p className="data-table__empty-hint">
                    Try a different search term.
                  </p>
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={rowKey(row)}>
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={column.align === 'right' ? 'is-right' : ''}
                    >
                      {renderCell(row, column)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="data-table__footer">
        <p className="data-table__count" aria-live="polite">
          {info.total === 0 ? (
            'No results'
          ) : (
            <>
              Showing <strong>{info.from}</strong>–<strong>{info.to}</strong> of{' '}
              <strong>{info.total}</strong>
            </>
          )}
        </p>

        <div className="data-table__pager">
          <label className="data-table__pagesize">
            <span className="u-visually-hidden">Rows per page</span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              aria-label="Rows per page"
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size} / page
                </option>
              ))}
            </select>
          </label>

          <div className="data-table__nav">
            <button
              type="button"
              className="data-table__nav-btn"
              onClick={() => setPage((p) => p - 1)}
              disabled={!info.hasPrev}
              aria-label="Previous page"
            >
              <Icon name="chevronLeft" size={16} />
            </button>
            <span className="data-table__page">
              Page {info.page} of {info.totalPages}
            </span>
            <button
              type="button"
              className="data-table__nav-btn"
              onClick={() => setPage((p) => p + 1)}
              disabled={!info.hasNext}
              aria-label="Next page"
            >
              <Icon name="chevronRight" size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export { renderCell };
