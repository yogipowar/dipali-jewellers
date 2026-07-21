import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AccountFilters from '../components/accounts/AccountFilters';
import AccountTable from '../components/accounts/AccountTable';
import Modal from '../components/ui/Modal';
import Card from '../components/ui/Card';
import { useAccounts } from '../context/AccountsContext';
import { getAccountDisplayName } from '../constants/accountConstants';
import styles from './Pages.module.css';

const PAGE_SIZE = 5;

export default function Accounts() {
  const navigate = useNavigate();
  const { searchAccounts, deleteAccount, isLoading } = useAccounts();
  const [search, setSearch] = useState('');
  const [accountType, setAccountType] = useState('all');
  const [page, setPage] = useState(1);
  const [listLoading, setListLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    setListLoading(true);
    const timer = setTimeout(() => setListLoading(false), 350);
    return () => clearTimeout(timer);
  }, [search, accountType]);

  useEffect(() => {
    setPage(1);
  }, [search, accountType]);

  const filtered = useMemo(
    () => searchAccounts({ search, accountType }),
    [searchAccounts, search, accountType]
  );

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteAccount(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className={styles.page}>
      <Card>
        <AccountFilters
          search={search}
          accountType={accountType}
          onSearchChange={setSearch}
          onTypeChange={setAccountType}
          onAddAccount={() => navigate('/accounts/create')}
        />
      </Card>

      <Card padding="none">
        <div style={{ padding: 'var(--space-4)' }}>
          <AccountTable
            accounts={paginated}
            isLoading={listLoading}
            page={page}
            pageSize={PAGE_SIZE}
            total={filtered.length}
            onPageChange={setPage}
            onView={(account) => navigate(`/accounts/${account.id}`)}
            onEdit={(account) => navigate(`/accounts/${account.id}/edit`)}
            onDelete={setDeleteTarget}
            onAddAccount={() => navigate('/accounts/create')}
          />
        </div>
      </Card>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Account"
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDelete}
        isLoading={isLoading}
      >
        Are you sure you want to delete{' '}
        <strong>{deleteTarget ? getAccountDisplayName(deleteTarget) : ''}</strong>? This action
        cannot be undone.
      </Modal>
    </div>
  );
}
