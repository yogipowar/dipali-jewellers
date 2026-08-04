import { Trash2 } from 'lucide-react';
import { METAL_TYPE_LABELS } from '../../constants/purchaseConstants';
import { formatCurrency } from '../../utils/formatters';
import styles from './PurchaseItemsGrid.module.css';

export default function PurchaseItemsGrid({
  items = [],
  selectedId,
  onSelect,
  onDelete,
}) {
  if (!items.length) {
    return (
      <div className={styles.empty}>
        No items added yet. Fill the form above and click Add Item.
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>#</th>
            <th>Tag</th>
            <th>Item</th>
            <th>Metal</th>
            <th>Pcs</th>
            <th>Gross</th>
            <th>Less</th>
            <th>Net</th>
            <th>Touch</th>
            <th>Fine</th>
            <th>Rate</th>
            <th>Amount</th>
            <th>Location</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => {
            const selected = item.id === selectedId;
            return (
              <tr
                key={item.id}
                className={selected ? styles.selected : ''}
                onClick={() => onSelect(item)}
              >
                <td>{index + 1}</td>
                <td>{item.tagNo || '—'}</td>
                <td>{item.itemName || '—'}</td>
                <td>{METAL_TYPE_LABELS[item.metalType] || item.metalType}</td>
                <td>{item.pcs ?? '—'}</td>
                <td>
                  {item.metalType === 'silver'
                    ? item.weightKg || 0
                    : item.grossWeight || 0}
                </td>
                <td>{item.metalType === 'gold' ? item.lessWeight || 0 : '—'}</td>
                <td>
                  {item.metalType === 'silver'
                    ? item.weightKg || 0
                    : item.netWeight || 0}
                </td>
                <td>{item.isFine9950 ? '99.50' : item.touch || '—'}</td>
                <td>{Number(item.fine || 0).toFixed(3)}</td>
                <td>{item.rate || 0}</td>
                <td>{formatCurrency(item.totalAmount)}</td>
                <td>{item.itemLocation || '—'}</td>
                <td>
                  <button
                    type="button"
                    className={styles.deleteBtn}
                    aria-label="Delete item"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item.id);
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
