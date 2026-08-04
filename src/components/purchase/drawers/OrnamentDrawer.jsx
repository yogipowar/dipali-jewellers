import { useState } from 'react';
import Input from '../../ui/Input';
import Button from '../../ui/Button';
import { formatCurrency } from '../../../utils/formatters';
import styles from './DrawerForm.module.css';

export default function OrnamentDrawer({ entries = [], onSave, onClose }) {
  const [form, setForm] = useState({
    description: '',
    pcs: 1,
    weight: '',
    amount: '',
  });

  const handleSave = () => {
    if (!form.description.trim()) return;
    onSave({
      id: `orn-${Date.now()}`,
      description: form.description.trim(),
      pcs: Number(form.pcs) || 0,
      weight: Number(form.weight) || 0,
      amount: Number(form.amount) || 0,
    });
    onClose();
  };

  return (
    <div className={styles.form}>
      <div className={styles.grid}>
        <Input
          label="Description"
          value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          className={styles.full}
          required
        />
        <Input
          label="Pcs"
          type="number"
          min="0"
          value={form.pcs}
          onChange={(e) => setForm((p) => ({ ...p, pcs: e.target.value }))}
        />
        <Input
          label="Weight"
          type="number"
          min="0"
          step="any"
          value={form.weight}
          onChange={(e) => setForm((p) => ({ ...p, weight: e.target.value }))}
        />
        <Input
          label="Amount"
          type="number"
          min="0"
          step="any"
          value={form.amount}
          onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
        />
      </div>
      <div className={styles.list}>
        {entries.length === 0 ? (
          <p className={styles.empty}>No ornaments added yet.</p>
        ) : (
          entries.map((row) => (
            <div key={row.id} className={styles.row}>
              <div>
                <strong>{row.description}</strong>
                <div className={styles.rowMeta}>
                  {row.pcs} pcs · {row.weight} wt · {formatCurrency(row.amount)}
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
          Add Ornament
        </Button>
      </div>
    </div>
  );
}
