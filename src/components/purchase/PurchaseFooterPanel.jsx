import { PURCHASE_ACTIONS } from '../../constants/purchaseConstants';
import { formatCurrency } from '../../utils/formatters';
import styles from './PurchaseFooterPanel.module.css';

function formatSigned(value, digits = 2) {
  const num = Number(value) || 0;
  const text =
    digits === 3
      ? num.toFixed(3)
      : formatCurrency(num).replace('₹', '').trim();
  return { text: num < 0 ? text : text, negative: num < 0, raw: num };
}

function buildLedgerRows(actions = {}) {
  const rows = [];

  (actions.receipts || []).forEach((row) => {
    rows.push({
      id: row.id,
      description: `RECEIPT ${String(row.mode || 'CASH').toUpperCase()}`,
      detail: row.note || '',
      fine: null,
      amount: Number(row.amount) || 0,
    });
  });

  (actions.payments || []).forEach((row) => {
    rows.push({
      id: row.id,
      description: `PAYMENT ${String(row.mode || 'CASH').toUpperCase()}`,
      detail: row.note || '',
      fine: null,
      amount: -(Number(row.amount) || 0),
    });
  });

  (actions.adjusts || []).forEach((row) => {
    const signed = row.type === 'credit' ? -Number(row.amount || 0) : Number(row.amount || 0);
    rows.push({
      id: row.id,
      description: `ADJUST ${String(row.type || '').toUpperCase()}`,
      detail: row.note || '',
      fine: null,
      amount: signed,
    });
  });

  (actions.metalReceipts || []).forEach((row) => {
    rows.push({
      id: row.id,
      description: `METAL RCPT ${String(row.metal || '').toUpperCase()}`,
      detail: `Purity ${row.purity || 0}`,
      fine: Number(row.fine) || 0,
      amount: null,
    });
  });

  (actions.metalPaids || []).forEach((row) => {
    rows.push({
      id: row.id,
      description: `METAL PAID ${String(row.metal || '').toUpperCase()}`,
      detail: `Purity ${row.purity || 0}`,
      fine: -(Number(row.fine) || 0),
      amount: null,
    });
  });

  if (actions.goldBhav !== '' && actions.goldBhav != null) {
    rows.push({
      id: 'gold-bhav',
      description: 'S.GOLD BHAV',
      detail: `@${Number(actions.goldBhav).toLocaleString('en-IN')}`,
      fine: null,
      amount: Number(actions.goldBhav) || 0,
    });
  }

  if (actions.silverBhav !== '' && actions.silverBhav != null) {
    rows.push({
      id: 'silver-bhav',
      description: 'S.SILVER BHAV',
      detail: `@${Number(actions.silverBhav).toLocaleString('en-IN')}`,
      fine: null,
      amount: Number(actions.silverBhav) || 0,
    });
  }

  (actions.transfers || []).forEach((row) => {
    rows.push({
      id: row.id,
      description: 'TRANSFER',
      detail: row.note || row.party || '',
      fine: Number(row.fine) || null,
      amount: Number(row.amount) || 0,
    });
  });

  (actions.balAdjusts || []).forEach((row) => {
    const signed = row.type === 'credit' ? -Number(row.amount || 0) : Number(row.amount || 0);
    rows.push({
      id: row.id,
      description: 'BAL. ADJUST',
      detail: row.note || '',
      fine: Number(row.fine) || null,
      amount: signed,
    });
  });

  (actions.commissions || []).forEach((row) => {
    rows.push({
      id: row.id,
      description: 'COMMISSION',
      detail: row.note || '',
      fine: null,
      amount: Number(row.amount) || 0,
    });
  });

  return rows;
}

function ValueBox({ value, digits = 2, empty = false }) {
  if (empty || value === null || value === undefined || value === '') {
    return <div className={styles.box} />;
  }
  const formatted = formatSigned(value, digits);
  return (
    <div className={`${styles.box} ${formatted.negative ? styles.negative : ''}`}>
      {digits === 3 ? Number(value).toFixed(3) : formatCurrency(value).replace(/^₹\s?/, '')}
    </div>
  );
}

export default function PurchaseFooterPanel({
  actions = {},
  totals = {},
  activeAction,
  onAction,
}) {
  const rows = buildLedgerRows(actions);

  return (
    <div className={styles.footer}>
      <div className={styles.actionsCol} role="toolbar" aria-label="Purchase actions">
        {PURCHASE_ACTIONS.map((action) => (
          <button
            key={action.id}
            type="button"
            className={`${styles.actionBtn} ${
              activeAction === action.id ? styles.actionBtnActive : ''
            }`}
            onClick={() => onAction(action.id)}
          >
            {action.label}
          </button>
        ))}
      </div>

      <div className={styles.mainCol}>
        <div className={styles.ledgerWrap}>
          {rows.length === 0 ? (
            <div className={styles.empty}>No receipts / payments / adjustments yet.</div>
          ) : (
            <table className={styles.ledger}>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Details</th>
                  <th>Fine</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td>{row.description}</td>
                    <td>{row.detail || '—'}</td>
                    <td
                      className={`${styles.num} ${
                        row.fine != null && row.fine < 0 ? styles.negative : ''
                      }`}
                    >
                      {row.fine == null ? '' : Number(row.fine).toFixed(3)}
                    </td>
                    <td
                      className={`${styles.num} ${
                        row.amount != null && row.amount < 0 ? styles.negative : ''
                      }`}
                    >
                      {row.amount == null
                        ? ''
                        : formatCurrency(row.amount).replace(/^₹\s?/, '')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className={styles.finalCalc} aria-label="Final calculation">
          <div className={styles.label}>Bill Total</div>
          <ValueBox value={totals.billTotalFine ?? totals.totalFine} digits={3} />
          <div className={`${styles.box} ${styles.hideMobile}`} />
          <ValueBox value={totals.billTotalAmount ?? totals.totalAmount} />

          <div className={styles.label}>Adjustments</div>
          <ValueBox value={totals.adjustmentFine} digits={3} />
          <div className={`${styles.box} ${styles.hideMobile}`} />
          <ValueBox value={totals.adjustmentAmount} />

          <div className={`${styles.label} ${styles.labelNet}`}>Net Balance</div>
          <ValueBox value={totals.netFine ?? totals.metalFineBalance} digits={3} />
          <div className={`${styles.box} ${styles.hideMobile}`} />
          <ValueBox value={totals.netAmount ?? totals.cashBalance} />
        </div>
      </div>
    </div>
  );
}
