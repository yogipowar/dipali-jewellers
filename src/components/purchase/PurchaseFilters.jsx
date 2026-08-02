import { Search, Plus } from 'lucide-react';
import Input from '../ui/Input';
import Button from '../ui/Button';
import styles from './PurchaseFilters.module.css';

const STATUS_FILTERS = [
  { id: 'all', label: 'All Purchases' },
  { id: 'draft', label: 'Draft' },
  { id: 'completed', label: 'Completed' },
];

export default function PurchaseFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
  onAddPurchase,
}) {
  return (
    <div className={styles.filters}>
      <div className={styles.topRow}>
        <div className={styles.searchWrap}>
          <Input
            name="search"
            placeholder="Search by purchase no, supplier, tag, item..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            iconLeft={<Search size={16} />}
          />
        </div>
        <div className={styles.actions}>
          <Button type="button" onClick={onAddPurchase}>
            <Plus size={16} />
            Add Purchase
          </Button>
        </div>
      </div>

      <div className={styles.tabs} role="tablist" aria-label="Purchase status filter">
        {STATUS_FILTERS.map((filter) => (
          <button
            key={filter.id}
            type="button"
            className={`${styles.tab} ${status === filter.id ? styles.tabActive : ''}`}
            onClick={() => onStatusChange(filter.id)}
          >
            {filter.label}
          </button>
        ))}
      </div>
    </div>
  );
}
