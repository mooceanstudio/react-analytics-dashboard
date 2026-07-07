import { describe, expect, it } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DataTable from '../components/DataTable.jsx';

const columns = [
  { key: 'name', label: 'User', sortable: true, searchable: true, type: 'text' },
  { key: 'plan', label: 'Plan', sortable: true, searchable: true, type: 'text' },
  { key: 'mrr', label: 'MRR', sortable: true, searchable: false, type: 'number', align: 'right' },
];

const data = [
  { id: 'a', name: 'Ada Lovelace', plan: 'Pro', mrr: 90 },
  { id: 'b', name: 'Grace Hopper', plan: 'Enterprise', mrr: 499 },
  { id: 'c', name: 'Alan Turing', plan: 'Pro', mrr: 29 },
  { id: 'd', name: 'Katherine Johnson', plan: 'Business', mrr: 120 },
];

function renderTable(props = {}) {
  return render(
    <DataTable columns={columns} data={data} initialPageSize={2} {...props} />
  );
}

describe('DataTable', () => {
  it('renders the first page of rows and a total count', () => {
    renderTable();
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.getByText('Grace Hopper')).toBeInTheDocument();
    // page size is 2, so row 3 should not be visible yet
    expect(screen.queryByText('Alan Turing')).toBeNull();
    expect(screen.getByText(/Page 1 of 2/)).toBeInTheDocument();
  });

  it('paginates to the next page', async () => {
    const user = userEvent.setup();
    renderTable();
    await user.click(screen.getByLabelText('Next page'));
    expect(screen.getByText('Alan Turing')).toBeInTheDocument();
    expect(screen.queryByText('Ada Lovelace')).toBeNull();
  });

  it('filters rows via the search box', async () => {
    const user = userEvent.setup();
    renderTable({ initialPageSize: 10 });
    await user.type(screen.getByLabelText('Search table'), 'grace');
    // The search input is debounced, so wait for the filter to settle.
    await waitFor(() =>
      expect(screen.queryByText('Ada Lovelace')).toBeNull()
    );
    expect(screen.getByText('Grace Hopper')).toBeInTheDocument();
  });

  it('shows an empty state when nothing matches', async () => {
    const user = userEvent.setup();
    renderTable();
    await user.type(screen.getByLabelText('Search table'), 'zzzzz');
    expect(await screen.findByText('No matching records')).toBeInTheDocument();
  });

  it('sorts by a column when its header is clicked', async () => {
    const user = userEvent.setup();
    renderTable({ initialPageSize: 10 });
    // Sort by MRR ascending: lowest (Alan, 29) should come first.
    await user.click(screen.getByRole('button', { name: /MRR/i }));
    const rows = screen.getAllByRole('row');
    // rows[0] is the header row
    const firstBody = within(rows[1]);
    expect(firstBody.getByText('Alan Turing')).toBeInTheDocument();
  });

  it('exposes aria-sort state on the active header', async () => {
    const user = userEvent.setup();
    renderTable({ initialPageSize: 10 });
    const header = screen.getByRole('columnheader', { name: /MRR/i });
    expect(header).toHaveAttribute('aria-sort', 'none');
    await user.click(screen.getByRole('button', { name: /MRR/i }));
    expect(header).toHaveAttribute('aria-sort', 'ascending');
  });
});
