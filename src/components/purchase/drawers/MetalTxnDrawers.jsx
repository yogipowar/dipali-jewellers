import { useState } from 'react';
import Input from '../../ui/Input';
import Select from '../../ui/Select';
import Button from '../../ui/Button';
import { METAL_TYPE_OPTIONS } from '../../../constants/purchaseConstants';
import styles from './DrawerForm.module.css';

function MetalTxnDrawer({
  titleSave,
  emptyLabel,
  entries = [],
  onSave,
  onClose,
  idPrefix,
}) {
  const [form, setForm] = useState({
    metal: 'gold',
    weight: '',
    purity: '',
    fine: '',
    note: '',
  });

  const update = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'weight' || field === 'purity') {
        const weight = Number(field === 'weight' ? value : next.weight) || 0;
        const purity = Number(field === 'purity' ? value : next.purity) || 0;
        next.fine = ((weight * purity) / 100).toFixed(3);
      }
      return next;
    });
  };

  const handleSave = () => {
    if (!form.weight || Number(form.weight) < 0) return;
    onSave({
      id: `${idPrefix}-${Date.now()}`,
      metal: form.metal,
      weight: Number(form.weight),
      purity: Number(form.purity) || 0,
      fine: Number(form.fine) || 0,
      note: form.note,
    });
    onClose();
  };

  return (
    <div className={styles.form}>
      <div className={styles.grid}>
        <Select
          label="Metal"
          options={METAL_TYPE_OPTIONS.filter((o) => o.value !== 'stone')}
          value={form.metal}
          onChange={(e) => update('metal', e.target.value)}
        />
        <Input
          label="Weight"
          type="number"
          min="0"
          step="any"
          value={form.weight}
          onChange={(e) => update('weight', e.target.value)}
          required
        />
        <Input
          label="Purity"
          type="number"
          min="0"
          step="any"
          value={form.purity}
          onChange={(e) => update('purity', e.target.value)}
        />
        <Input
          label="Fine"
          type="number"
          min="0"
          step="any"
          value={form.fine}
          onChange={(e) => setForm((p) => ({ ...p, fine: e.target.value }))}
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
          <p className={styles.empty}>{emptyLabel}</p>
        ) : (
          entries.map((row) => (
            <div key={row.id} className={styles.row}>
              <div>
                <strong>
                  {row.metal} · {row.weight} wt · Fine {row.fine}
                </strong>
                <div className={styles.rowMeta}>
                  Purity {row.purity} {row.note ? `· ${row.note}` : ''}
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
          {titleSave}
        </Button>
      </div>
    </div>
  );
}

export function MetalReceiptDrawer(props) {
  return (
    <MetalTxnDrawer
      {...props}
      titleSave="Add Metal Receipt"
      emptyLabel="No metal receipts yet."
      idPrefix="mrcpt"
    />
  );
}

export function MetalPaidDrawer(props) {
  return (
    <MetalTxnDrawer
      {...props}
      titleSave="Add Metal Paid"
      emptyLabel="No metal paid entries yet."
      idPrefix="mpaid"
    />
  );
}
