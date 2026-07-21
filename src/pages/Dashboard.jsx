import { Construction } from 'lucide-react';
import styles from './Pages.module.css';

export default function Dashboard() {
  return (
    <div className={styles.placeholder}>
      <Construction size={32} style={{ marginBottom: 16, color: 'var(--color-primary-dark)' }} />
      <h2 className={styles.placeholderTitle}>Dashboard Coming Soon</h2>
      <p className={styles.placeholderText}>
        The dashboard module will include business KPIs, recent activity, and jewellery operations
        insights. For now, use Accounts to manage suppliers, karagirs, and customers.
      </p>
    </div>
  );
}
