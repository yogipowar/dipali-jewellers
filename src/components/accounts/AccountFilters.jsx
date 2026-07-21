import { Search, Plus, Filter } from 'lucide-react';
import Input from '../ui/Input';
import Button from '../ui/Button';
import styles from './AccountFilters.module.css';

const TYPE_FILTERS = [
  { id: 'all', label: 'All Accounts' },
  { id: 'supplier', label: 'Suppliers' },
  { id: 'karagir', label: 'Karagirs' },
  { id: 'customer', label: 'Customers' },
];

export default function AccountFilters({
  search,
  accountType,
  onSearchChange,
  onTypeChange,
  onAddAccount,
}) {
  return (
    <div className={styles.filters}>
      <div className={styles.topRow}>
        <div className={styles.searchWrap}>
          <Input
            name="search"
            placeholder="Search by name, mobile, city, code..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            iconLeft={<Search size={16} />}
          />
        </div>
        <div className={styles.actions}>
          <Button variant="secondary" type="button">
            <Filter size={16} />
            Filter
          </Button>
          <Button type="button" onClick={onAddAccount}>
            <Plus size={16} />
            Add Account
          </Button>
        </div>
      </div>

      <div className={styles.tabs} role="tablist" aria-label="Account type filter">
        {TYPE_FILTERS.map((filter) => (
          <button
            key={filter.id}
            type="button"
            className={`${styles.tab} ${accountType === filter.id ? styles.tabActive : ''}`}
            onClick={() => onTypeChange(filter.id)}
          >
            {filter.label}
          </button>
        ))}
      </div>
    </div>
  );
}
