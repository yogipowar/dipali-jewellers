import { Eye, Pencil, Trash2, ShoppingBag } from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';
import { PURCHASE_STATUS_LABELS } from '../../constants/purchaseConstants';
import { formatCurrency, formatDate, capitalize } from '../../utils/formatters';
import styles from './PurchaseTable.module.css';

function PurchaseActions({ purchase, onView, onEdit, onDelete }) {
  return (
    <div className={styles.actions}>
      <button
        type="button"
        className={styles.actionBtn}
        onClick={() => onView(purchase)}
        aria-label="View purchase"
        title="View"
      >
        <Eye size={16} />
      </button>
      <button
        type="button"
        className={styles.actionBtn}
        onClick={() => onEdit(purchase)}
        aria-label="Edit purchase"
        title="Edit"
      >
        <Pencil size={16} />
      </button>
      <button
        type="button"
        className={`${styles.actionBtn} ${styles.deleteBtn}`}
        onClick={() => onDelete(purchase)}
        aria-label="Delete purchase"
        title="Delete"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

export default function PurchaseTable({
  purchases = [],
  isLoading = false,
  page,
  pageSize,
  total,
  onPageChange,
  onView,
  onEdit,
  onDelete,
  onAddPurchase,
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  if (isLoading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner} />
        Loading purchases...
      </div>
    );
  }

  if (!purchases.length) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="No purchases found"
        description="Try adjusting your search or create a new purchase bill."
        action={<Button onClick={onAddPurchase}>Add Purchase</Button>}
      />
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Purchase No</th>
              <th>Date</th>
              <th>Party</th>
              <th>Items</th>
              <th>Total Fine</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {purchases.map((purchase) => (
              <tr key={purchase.id}>
                <td>
                  <div className={styles.nameCell}>
                    <span className={styles.name}>{purchase.purchaseNo}</span>
                    <span className={styles.meta}>
                      {purchase.items?.[0]?.itemName || '—'}
                      {purchase.items?.length > 1 ? ` +${purchase.items.length - 1}` : ''}
                    </span>
                  </div>
                </td>
                <td>{formatDate(purchase.purchaseDate)}</td>
                <td>
                  <div className={styles.nameCell}>
                    <span className={styles.name}>
                      {purchase.partyName || purchase.supplierName || '—'}
                    </span>
                    <span className={styles.meta}>
                      {purchase.partyType === 'customer' ? 'Customer' : 'Supplier'}
                    </span>
                  </div>
                </td>
                <td>{purchase.totals?.itemCount ?? purchase.items?.length ?? 0}</td>
                <td>{(purchase.totals?.totalFine ?? 0).toFixed(3)}</td>
                <td>{formatCurrency(purchase.totals?.totalAmount)}</td>
                <td>
                  <Badge variant={purchase.status === 'completed' ? 'success' : 'warning'}>
                    {PURCHASE_STATUS_LABELS[purchase.status] || capitalize(purchase.status)}
                  </Badge>
                </td>
                <td>
                  <PurchaseActions
                    purchase={purchase}
                    onView={onView}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.cards}>
        {purchases.map((purchase) => (
          <div key={purchase.id} className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <div className={styles.name}>{purchase.purchaseNo}</div>
                <div className={styles.meta}>
                  {purchase.partyType === 'customer' ? 'Customer' : 'Supplier'}:{' '}
                  {purchase.partyName || purchase.supplierName || '—'}
                </div>
              </div>
              <Badge variant={purchase.status === 'completed' ? 'success' : 'warning'}>
                {PURCHASE_STATUS_LABELS[purchase.status] || capitalize(purchase.status)}
              </Badge>
            </div>
            <div className={styles.cardMeta}>
              <div>
                <div className={styles.metaLabel}>Date</div>
                <div className={styles.metaValue}>{formatDate(purchase.purchaseDate)}</div>
              </div>
              <div>
                <div className={styles.metaLabel}>Items</div>
                <div className={styles.metaValue}>{purchase.totals?.itemCount ?? 0}</div>
              </div>
              <div>
                <div className={styles.metaLabel}>Total Fine</div>
                <div className={styles.metaValue}>
                  {(purchase.totals?.totalFine ?? 0).toFixed(3)}
                </div>
              </div>
              <div>
                <div className={styles.metaLabel}>Amount</div>
                <div className={styles.metaValue}>
                  {formatCurrency(purchase.totals?.totalAmount)}
                </div>
              </div>
            </div>
            <div className={styles.cardActions}>
              <Button size="sm" variant="secondary" onClick={() => onView(purchase)}>
                View
              </Button>
              <Button size="sm" variant="outline" onClick={() => onEdit(purchase)}>
                Edit
              </Button>
              <Button size="sm" variant="ghost" onClick={() => onDelete(purchase)}>
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.pagination}>
        <div className={styles.pageInfo}>
          Showing {from}–{to} of {total} purchases
        </div>
        <div className={styles.pageControls}>
          <Button
            size="sm"
            variant="secondary"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            Previous
          </Button>
          <span className={styles.pageInfo}>
            Page {page} of {totalPages}
          </span>
          <Button
            size="sm"
            variant="secondary"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
