import { Truck, Hammer, User } from 'lucide-react';
import { ACCOUNT_TYPES } from '../../constants/accountConstants';
import styles from './AccountTypeSelector.module.css';

const options = [
  {
    type: ACCOUNT_TYPES.SUPPLIER,
    label: 'Supplier',
    icon: Truck,
  },
  {
    type: ACCOUNT_TYPES.KARAGIR,
    label: 'Karagir',
    icon: Hammer,
  },
  {
    type: ACCOUNT_TYPES.CUSTOMER,
    label: 'Customer',
    icon: User,
  },
];

export default function AccountTypeSelector({
  value,
  onChange,
  disabled = false,
  compact = false,
}) {
  return (
    <div
      className={`${styles.selector} ${compact ? styles.selectorCompact : ''}`}
      role="radiogroup"
      aria-label="Account type"
    >
      {options.map(({ type, label, icon: Icon }) => {
        const selected = value === type;
        return (
          <button
            key={type}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            className={`${styles.option} ${selected ? styles.optionSelected : ''}`}
            onClick={() => onChange(type)}
          >
            <span className={styles.headingRow}>
              <span className={styles.icon}>
                <Icon size={16} />
              </span>
              <span className={styles.label}>{label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
