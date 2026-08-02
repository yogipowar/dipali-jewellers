import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PurchaseFilters from '../components/purchase/PurchaseFilters';
import PurchaseTable from '../components/purchase/PurchaseTable';
import Modal from '../components/ui/Modal';
import Card from '../components/ui/Card';
import { usePurchases } from '../context/PurchaseContext';
import styles from './Pages.module.css';

const PAGE_SIZE = 5;

export default function Purchases() {
  const navigate = useNavigate();
  const { searchPurchases, deletePurchase, isLoading } = usePurchases();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [listLoading, setListLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    setListLoading(true);
    const timer = setTimeout(() => setListLoading(false), 350);
    return () => clearTimeout(timer);
  }, [search, status]);

  useEffect(() => {
    setPage(1);
  }, [search, status]);

  const filtered = useMemo(
    () => searchPurchases({ search, status }),
    [searchPurchases, search, status]
  );

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deletePurchase(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className={styles.page}>
      <Card>
        <PurchaseFilters
          search={search}
          status={status}
          onSearchChange={setSearch}
          onStatusChange={setStatus}
          onAddPurchase={() => navigate('/purchase/create')}
        />
      </Card>

      <Card padding="none">
        <div style={{ padding: 'var(--space-4)' }}>
          <PurchaseTable
            purchases={paginated}
            isLoading={listLoading}
            page={page}
            pageSize={PAGE_SIZE}
            total={filtered.length}
            onPageChange={setPage}
            onView={(purchase) => navigate(`/purchase/${purchase.id}`)}
            onEdit={(purchase) => navigate(`/purchase/${purchase.id}/edit`)}
            onDelete={setDeleteTarget}
            onAddPurchase={() => navigate('/purchase/create')}
          />
        </div>
      </Card>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Purchase"
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDelete}
        isLoading={isLoading}
      >
        Are you sure you want to delete{' '}
        <strong>{deleteTarget?.purchaseNo || 'this purchase'}</strong>? This action cannot be
        undone.
      </Modal>
    </div>
  );
}
