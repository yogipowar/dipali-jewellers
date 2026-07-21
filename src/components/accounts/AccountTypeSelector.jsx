import { Truck, Hammer, User } from 'lucide-react';
import { ACCOUNT_TYPES } from '../../constants/accountConstants';
import styles from './AccountTypeSelector.module.css';

const options = [
  {
    type: ACCOUNT_TYPES.SUPPLIER,
    label: 'Supplier',
    description: 'Vendors providing gold, silver, diamonds & materials',
    icon: Truck,
  },
  {
    type: ACCOUNT_TYPES.KARAGIR,
    label: 'Karagir',
    description: 'Artisans and craftsmen for manufacturing work',
    icon: Hammer,
  },
  {
    type: ACCOUNT_TYPES.CUSTOMER,
    label: 'Customer',
    description: 'Retail, VIP and corporate jewellery buyers',
    icon: User,
  },
];

export default function AccountTypeSelector({ value, onChange, disabled = false }) {
  return (
    <div className={styles.selector} role="radiogroup" aria-label="Account type">
      {options.map(({ type, label, description, icon: Icon }) => {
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
            <span className={styles.icon}>
              <Icon size={18} />
            </span>
            <span className={styles.label}>{label}</span>
            <span className={styles.description}>{description}</span>
          </button>
        );
      })}
    </div>
  );
}
