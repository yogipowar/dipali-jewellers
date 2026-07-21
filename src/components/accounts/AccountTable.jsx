import { Eye, Pencil, Trash2, Users } from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';
import {
  ACCOUNT_TYPE_LABELS,
  getAccountDisplayName,
} from '../../constants/accountConstants';
import { formatBalance, formatCurrency, capitalize } from '../../utils/formatters';
import styles from './AccountTable.module.css';

function getAccountCode(account) {
  return (
    account.accountDetails?.supplierCode ||
    account.accountDetails?.karagirCode ||
    account.accountDetails?.customerCode ||
    '—'
  );
}

function AccountActions({ account, onView, onEdit, onDelete }) {
  return (
    <div className={styles.actions}>
      <button
        type="button"
        className={styles.actionBtn}
        onClick={() => onView(account)}
        aria-label="View account"
        title="View"
      >
        <Eye size={16} />
      </button>
      <button
        type="button"
        className={styles.actionBtn}
        onClick={() => onEdit(account)}
        aria-label="Edit account"
        title="Edit"
      >
        <Pencil size={16} />
      </button>
      <button
        type="button"
        className={`${styles.actionBtn} ${styles.deleteBtn}`}
        onClick={() => onDelete(account)}
        aria-label="Delete account"
        title="Delete"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

export default function AccountTable({
  accounts = [],
  isLoading = false,
  page,
  pageSize,
  total,
  onPageChange,
  onView,
  onEdit,
  onDelete,
  onAddAccount,
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  if (isLoading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner} />
        Loading accounts...
      </div>
    );
  }

  if (!accounts.length) {
    return (
      <EmptyState
        icon={Users}
        title="No accounts found"
        description="Try adjusting your search or filters, or create a new account."
        action={
          <Button onClick={onAddAccount}>
            Add Account
          </Button>
        }
      />
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Account Name</th>
              <th>Account Type</th>
              <th>Mobile Number</th>
              <th>City</th>
              <th>Opening Gold</th>
              <th>Opening Silver</th>
              <th>Opening Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((account) => (
              <tr key={account.id}>
                <td>
                  <div className={styles.nameCell}>
                    <span className={styles.name}>{getAccountDisplayName(account)}</span>
                    <span className={styles.code}>{getAccountCode(account)}</span>
                  </div>
                </td>
                <td>
                  <Badge variant={account.accountType}>
                    {ACCOUNT_TYPE_LABELS[account.accountType]}
                  </Badge>
                </td>
                <td>{account.personalDetails?.mobileNumber || '—'}</td>
                <td>{account.personalDetails?.city || '—'}</td>
                <td>
                  {formatBalance(account.openingBalance?.gold?.value, account.openingBalance?.gold?.type)}
                </td>
                <td>
                  {formatBalance(
                    account.openingBalance?.silver?.value,
                    account.openingBalance?.silver?.type
                  )}
                </td>
                <td>
                  {formatCurrency(account.openingBalance?.amount?.value)}{' '}
                  <span className={styles.code}>
                    {(account.openingBalance?.amount?.type || 'dr').toUpperCase()}
                  </span>
                </td>
                <td>
                  <Badge variant={account.status === 'active' ? 'success' : 'danger'}>
                    {capitalize(account.status)}
                  </Badge>
                </td>
                <td>
                  <AccountActions
                    account={account}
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
        {accounts.map((account) => (
          <div key={account.id} className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <div className={styles.name}>{getAccountDisplayName(account)}</div>
                <div className={styles.code}>{getAccountCode(account)}</div>
              </div>
              <Badge variant={account.accountType}>
                {ACCOUNT_TYPE_LABELS[account.accountType]}
              </Badge>
            </div>
            <div className={styles.cardMeta}>
              <div>
                <div className={styles.metaLabel}>Mobile</div>
                <div className={styles.metaValue}>
                  {account.personalDetails?.mobileNumber || '—'}
                </div>
              </div>
              <div>
                <div className={styles.metaLabel}>City</div>
                <div className={styles.metaValue}>{account.personalDetails?.city || '—'}</div>
              </div>
              <div>
                <div className={styles.metaLabel}>Opening Gold</div>
                <div className={styles.metaValue}>
                  {formatBalance(
                    account.openingBalance?.gold?.value,
                    account.openingBalance?.gold?.type
                  )}
                </div>
              </div>
              <div>
                <div className={styles.metaLabel}>Opening Amount</div>
                <div className={styles.metaValue}>
                  {formatCurrency(account.openingBalance?.amount?.value)}
                </div>
              </div>
            </div>
            <div className={styles.cardActions}>
              <Button size="sm" variant="secondary" onClick={() => onView(account)}>
                View
              </Button>
              <Button size="sm" variant="outline" onClick={() => onEdit(account)}>
                Edit
              </Button>
              <Button size="sm" variant="ghost" onClick={() => onDelete(account)}>
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.pagination}>
        <div className={styles.pageInfo}>
          Showing {from}–{to} of {total} accounts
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
