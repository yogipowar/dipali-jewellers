import { useState } from 'react';
import Input from '../../ui/Input';
import Button from '../../ui/Button';
import { formatCurrency } from '../../../utils/formatters';
import styles from './DrawerForm.module.css';

export function GoldBhavDrawer({ value = '', onSave, onClose }) {
  const [bhav, setBhav] = useState(value ?? '');

  return (
    <div className={styles.form}>
      <div className={styles.grid}>
        <Input
          label="Gold Bhav (Rate)"
          type="number"
          min="0"
          step="any"
          value={bhav}
          onChange={(e) => setBhav(e.target.value)}
          helperText={bhav !== '' ? `Current: ${formatCurrency(bhav)}` : undefined}
        />
      </div>
      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="button"
          onClick={() => {
            onSave(bhav === '' ? '' : Number(bhav));
            onClose();
          }}
        >
          Save Gold Bhav
        </Button>
      </div>
    </div>
  );
}

export function SilverBhavDrawer({ value = '', onSave, onClose }) {
  const [bhav, setBhav] = useState(value ?? '');

  return (
    <div className={styles.form}>
      <div className={styles.grid}>
        <Input
          label="Silver Bhav (Rate)"
          type="number"
          min="0"
          step="any"
          value={bhav}
          onChange={(e) => setBhav(e.target.value)}
          helperText={bhav !== '' ? `Current: ${formatCurrency(bhav)}` : undefined}
        />
      </div>
      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="button"
          onClick={() => {
            onSave(bhav === '' ? '' : Number(bhav));
            onClose();
          }}
        >
          Save Silver Bhav
        </Button>
      </div>
    </div>
  );
}
