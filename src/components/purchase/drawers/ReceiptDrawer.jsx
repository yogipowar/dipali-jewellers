import { useState } from 'react';
import Input from '../../ui/Input';
import Select from '../../ui/Select';
import Button from '../../ui/Button';
import { PAYMENT_MODES } from '../../../constants/purchaseConstants';
import { formatCurrency, formatDate } from '../../../utils/formatters';
import styles from './DrawerForm.module.css';

export default function ReceiptDrawer({ entries = [], onSave, onClose }) {
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    mode: 'Cash',
    amount: '',
    note: '',
  });

  const handleSave = () => {
    if (!form.amount || Number(form.amount) < 0) return;
    onSave({
      id: `rcpt-${Date.now()}`,
      ...form,
      amount: Number(form.amount),
    });
    onClose();
  };

  return (
    <div className={styles.form}>
      <div className={styles.grid}>
        <Input
          label="Date"
          type="date"
          value={form.date}
          onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
        />
        <Select
          label="Mode"
          options={PAYMENT_MODES}
          value={form.mode}
          onChange={(e) => setForm((p) => ({ ...p, mode: e.target.value }))}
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
        />
      </div>
      <div className={styles.list}>
        {entries.length === 0 ? (
          <p className={styles.empty}>No receipts added yet.</p>
        ) : (
          entries.map((row) => (
            <div key={row.id} className={styles.row}>
              <div>
                <strong>{formatCurrency(row.amount)}</strong> · {row.mode}
                <div className={styles.rowMeta}>
                  {formatDate(row.date)} {row.note ? `· ${row.note}` : ''}
                </div>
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
          Add Receipt
        </Button>
      </div>
    </div>
  );
}
