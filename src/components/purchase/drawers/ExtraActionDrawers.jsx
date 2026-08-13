import { useState } from 'react';
import Input from '../../ui/Input';
import Select from '../../ui/Select';
import Button from '../../ui/Button';
import { ADJUST_TYPES } from '../../../constants/purchaseConstants';
import { formatCurrency } from '../../../utils/formatters';
import styles from './DrawerForm.module.css';

export function TransferDrawer({ entries = [], onSave, onClose }) {
  const [form, setForm] = useState({
    party: '',
    fine: '',
    amount: '',
    note: '',
  });

  return (
    <div className={styles.form}>
      <div className={styles.grid}>
        <Input
          label="Party / Ref"
          value={form.party}
          onChange={(e) => setForm((p) => ({ ...p, party: e.target.value }))}
        />
        <Input
          label="Fine"
          type="number"
          step="any"
          value={form.fine}
          onChange={(e) => setForm((p) => ({ ...p, fine: e.target.value }))}
        />
        <Input
          label="Amount"
          type="number"
          step="any"
          value={form.amount}
          onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
        />
        <Input
          label="Note"
          value={form.note}
          onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
        />
      </div>
      <div className={styles.list}>
        {entries.length === 0 ? (
          <p className={styles.empty}>No transfers yet.</p>
        ) : (
          entries.map((row) => (
            <div key={row.id} className={styles.row}>
              <div>
                <strong>{row.party || 'Transfer'}</strong>
                <div className={styles.rowMeta}>
                  Fine {row.fine || 0} · {formatCurrency(row.amount)}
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
        <Button
          type="button"
          onClick={() => {
            onSave({
              id: `tr-${Date.now()}`,
              party: form.party,
              fine: Number(form.fine) || 0,
              amount: Number(form.amount) || 0,
              note: form.note,
            });
            onClose();
          }}
        >
          Add Transfer
        </Button>
      </div>
    </div>
  );
}

export function BalAdjustDrawer({ entries = [], onSave, onClose }) {
  const [form, setForm] = useState({
    type: 'debit',
    fine: '',
    amount: '',
    note: '',
  });

  return (
    <div className={styles.form}>
      <div className={styles.grid}>
        <Select
          label="Type"
          options={ADJUST_TYPES}
          value={form.type}
          onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
        />
        <Input
          label="Fine"
          type="number"
          step="any"
          value={form.fine}
          onChange={(e) => setForm((p) => ({ ...p, fine: e.target.value }))}
        />
        <Input
          label="Amount"
          type="number"
          step="any"
          value={form.amount}
          onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
        />
        <Input
          label="Note"
          value={form.note}
          onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
        />
      </div>
      <div className={styles.list}>
        {entries.length === 0 ? (
          <p className={styles.empty}>No balance adjustments yet.</p>
        ) : (
          entries.map((row) => (
            <div key={row.id} className={styles.row}>
              <div>
                <strong>{row.type}</strong>
                <div className={styles.rowMeta}>
                  Fine {row.fine || 0} · {formatCurrency(row.amount)}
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
        <Button
          type="button"
          onClick={() => {
            onSave({
              id: `ba-${Date.now()}`,
              type: form.type,
              fine: Number(form.fine) || 0,
              amount: Number(form.amount) || 0,
              note: form.note,
            });
            onClose();
          }}
        >
          Add Bal. Adjust
        </Button>
      </div>
    </div>
  );
}

export function CommissionDrawer({ entries = [], onSave, onClose }) {
  const [form, setForm] = useState({
    amount: '',
    note: '',
  });

  return (
    <div className={styles.form}>
      <div className={styles.grid}>
        <Input
          label="Commission Amount"
          type="number"
          min="0"
          step="any"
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
          <p className={styles.empty}>No commission entries yet.</p>
        ) : (
          entries.map((row) => (
            <div key={row.id} className={styles.row}>
              <div>
                <strong>{formatCurrency(row.amount)}</strong>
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
        <Button
          type="button"
          onClick={() => {
            if (form.amount === '' || Number(form.amount) < 0) return;
            onSave({
              id: `com-${Date.now()}`,
              amount: Number(form.amount) || 0,
              note: form.note,
            });
            onClose();
          }}
        >
          Add Commission
        </Button>
      </div>
    </div>
  );
}
