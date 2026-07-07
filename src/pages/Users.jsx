import { useMemo, useState } from 'react';
import Card from '../components/Card.jsx';
import DataTable from '../components/DataTable.jsx';
import useAsync from '../hooks/useAsync.js';
import { getUsers, USER_COLUMNS, STATUS_LIST } from '../data/mockService.js';
import { titleCase } from '../utils/format.js';
import './Users.css';

const FILTERS = ['all', ...STATUS_LIST];

export default function Users() {
  const { data, loading } = useAsync(getUsers, [], []);
  const [statusFilter, setStatusFilter] = useState('all');

  const rows = useMemo(() => {
    const list = data || [];
    if (statusFilter === 'all') return list;
    return list.filter((u) => u.status === statusFilter);
  }, [data, statusFilter]);

  const statusToolbar = (
    <div className="users__filters" role="group" aria-label="Filter by status">
      {FILTERS.map((status) => (
        <button
          key={status}
          type="button"
          className={`users__filter ${statusFilter === status ? 'is-active' : ''}`}
          aria-pressed={statusFilter === status}
          onClick={() => setStatusFilter(status)}
        >
          {status === 'all' ? 'All' : titleCase(status)}
        </button>
      ))}
    </div>
  );

  return (
    <div className="page">
      <Card
        title="All users"
        subtitle={loading ? 'Loading…' : `${rows.length} records`}
      >
        {loading ? (
          <div className="users__loading">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton users__row-skeleton" />
            ))}
          </div>
        ) : (
          <DataTable
            columns={USER_COLUMNS}
            data={rows}
            searchPlaceholder="Search by name, email, plan…"
            initialPageSize={8}
            toolbar={statusToolbar}
          />
        )}
      </Card>
    </div>
  );
}
