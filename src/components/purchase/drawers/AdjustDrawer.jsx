import { useState } from 'react';
import Input from '../../ui/Input';
import Select from '../../ui/Select';
import Button from '../../ui/Button';
import { ADJUST_TYPES } from '../../../constants/purchaseConstants';
import { formatCurrency } from '../../../utils/formatters';
import styles from './DrawerForm.module.css';

export default function AdjustDrawer({ entries = [], onSave, onClose }) {
  const [form, setForm] = useState({
    type: 'debit',
    amount: '',
    note: '',
  });

  const handleSave = () => {
    if (!form.amount || Number(form.amount) < 0) return;
    onSave({
      id: `adj-${Date.now()}`,
      ...form,
      amount: Number(form.amount),
    });
    onClose();
  };

  return (
    <div className={styles.form}>
      <div className={styles.grid}>
        <Select
          label="Adjust Type"
          options={ADJUST_TYPES}
          value={form.type}
          onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
        />
        <Input
          label="Amount"
          type="number"
          min="0"
          value={form.amount}
          onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
          required
        />
        <Input
          label="Note"
          value={form.note}
          onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
          className={styles.full}
        />
      </div>
      <div className={styles.list}>
        {entries.length === 0 ? (
          <p className={styles.empty}>No adjustments yet.</p>
        ) : (
          entries.map((row) => (
            <div key={row.id} className={styles.row}>
              <div>
                <strong>
                  {row.type === 'credit' ? '−' : '+'}
                  {formatCurrency(row.amount)}
                </strong>{' '}
                · {row.type}
                <div className={styles.rowMeta}>{row.note || '—'}</div>
              </div>
            </div>
          ))
        )}
      </div>
      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="button" onClick={handleSave}>
          Add Adjust
        </Button>
      </div>
    </div>
  );
}
