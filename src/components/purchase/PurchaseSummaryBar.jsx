import { formatCurrency, formatGrams } from '../../utils/formatters';
import styles from './PurchaseSummaryBar.module.css';

function Cell({ label, value, highlight = false }) {
  return (
    <div className={`${styles.cell} ${highlight ? styles.highlight : ''}`}>
      <div className={styles.label}>{label}</div>
      <div className={styles.value}>{value}</div>
    </div>
  );
}

export default function PurchaseSummaryBar({ totals = {} }) {
  return (
    <div className={styles.bar}>
      <Cell label="Total Pcs" value={totals.totalPcs ?? 0} />
      <Cell label="Total Gross" value={formatGrams(totals.totalGross)} />
      <Cell label="Total Less" value={formatGrams(totals.totalLess)} />
      <Cell label="Total Net" value={formatGrams(totals.totalNet)} />
      <Cell label="Total Fine" value={`${Number(totals.totalFine || 0).toFixed(3)}`} />
      <Cell label="Total Amount" value={formatCurrency(totals.totalAmount)} highlight />
      <Cell label="Gold Bhav" value={formatCurrency(totals.goldBhav)} />
      <Cell label="Silver Bhav" value={formatCurrency(totals.silverBhav)} />
      <Cell
        label="Cash Balance"
        value={formatCurrency(totals.cashBalance)}
        highlight
      />
      <Cell
        label="Metal Fine Bal."
        value={`${Number(totals.metalFineBalance || 0).toFixed(3)}`}
        highlight
      />
    </div>
  );
}
