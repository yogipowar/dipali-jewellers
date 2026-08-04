import { PURCHASE_ACTIONS } from '../../constants/purchaseConstants';
import styles from './PurchaseActionBar.module.css';

export default function PurchaseActionBar({ onAction }) {
  return (
    <div className={styles.bar} role="toolbar" aria-label="Purchase actions">
      {PURCHASE_ACTIONS.map((action) => (
        <button
          key={action.id}
          type="button"
          className={`${styles.btn} ${action.id === 'printSave' ? styles.primary : ''}`}
          onClick={() => onAction(action.id)}
        >
          {action.label}
        </button>
      ))}
    </div>
  );
}
