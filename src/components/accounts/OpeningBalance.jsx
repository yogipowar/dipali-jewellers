import Card from '../ui/Card';
import styles from './OpeningBalance.module.css';

function BalanceField({
  title,
  unit,
  prefix,
  value,
  balanceType,
  onValueChange,
  onTypeChange,
  error,
}) {
  return (
    <div className={styles.balanceCard}>
      <div className={styles.balanceHeader}>
        <span className={styles.balanceTitle}>{title}</span>
        <span className={styles.unit}>{unit}</span>
      </div>
      <div className={styles.inputRow}>
        {prefix && <span className={styles.prefix}>{prefix}</span>}
        <input
          type="number"
          min="0"
          step="any"
          className={styles.input}
          value={value ?? ''}
          onChange={(e) => onValueChange(e.target.value === '' ? '' : Number(e.target.value))}
          placeholder="0"
        />
        <div className={styles.toggle} role="group" aria-label={`${title} balance type`}>
          <button
            type="button"
            className={`${styles.toggleBtn} ${balanceType === 'dr' ? styles.toggleBtnActive : ''}`}
            onClick={() => onTypeChange('dr')}
          >
            Dr
          </button>
          <button
            type="button"
            className={`${styles.toggleBtn} ${balanceType === 'cr' ? styles.toggleBtnActive : ''}`}
            onClick={() => onTypeChange('cr')}
          >
            Cr
          </button>
        </div>
      </div>
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
}

export default function OpeningBalance({ value, onChange, errors = {}, compact = false }) {
  const updateField = (metal, key, nextValue) => {
    onChange({
      ...value,
      [metal]: {
        ...value[metal],
        [key]: nextValue,
      },
    });
  };

  return (
    <Card
      title="Opening Balance"
      subtitle="Common for suppliers, karagirs, and customers"
      className={`${styles.section} ${compact ? styles.sectionCompact : ''}`}
    >
      <div className={`${styles.grid} ${compact ? styles.gridCompact : ''}`}>
        <BalanceField
          title="Gold Balance"
          unit="grams"
          value={value.gold.value}
          balanceType={value.gold.type}
          onValueChange={(v) => updateField('gold', 'value', v)}
          onTypeChange={(t) => updateField('gold', 'type', t)}
          error={errors['openingBalance.gold.value']}
        />
        <BalanceField
          title="Silver Balance"
          unit="grams"
          value={value.silver.value}
          balanceType={value.silver.type}
          onValueChange={(v) => updateField('silver', 'value', v)}
          onTypeChange={(t) => updateField('silver', 'type', t)}
          error={errors['openingBalance.silver.value']}
        />
        <BalanceField
          title="Amount Balance"
          unit="INR"
          prefix="₹"
          value={value.amount.value}
          balanceType={value.amount.type}
          onValueChange={(v) => updateField('amount', 'value', v)}
          onTypeChange={(t) => updateField('amount', 'type', t)}
          error={errors['openingBalance.amount.value']}
        />
      </div>
    </Card>
  );
}
