import { Construction } from 'lucide-react';
import styles from './Pages.module.css';

export default function PlaceholderPage({ title = 'Module' }) {
  return (
    <div className={styles.placeholder}>
      <Construction size={32} style={{ marginBottom: 16, color: 'var(--color-primary-dark)' }} />
      <h2 className={styles.placeholderTitle}>{title}</h2>
      <p className={styles.placeholderText}>
        This module is planned for a future release. Navigation is available so the ERP shell is
        ready as features are added.
      </p>
    </div>
  );
}
