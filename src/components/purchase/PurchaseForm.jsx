import { useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import PurchaseItemForm from './PurchaseItemForm';
import { useAccounts } from '../../context/AccountsContext';
import {
  ACCOUNT_TYPES,
  getAccountDisplayName,
} from '../../constants/accountConstants';
import {
  PURCHASE_STATUS,
  PURCHASE_STATUS_LABELS,
  createEmptyPurchase,
  createEmptyPurchaseItem,
} from '../../constants/purchaseConstants';
import {
  validatePurchaseForm,
  withPurchaseTotals,
} from '../../utils/purchaseCalculations';
import { formatCurrency, formatGrams } from '../../utils/formatters';
import styles from './PurchaseForm.module.css';

const statusOptions = Object.entries(PURCHASE_STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export default function PurchaseForm({
  initialData,
  mode = 'create',
  onSubmit,
  onCancel,
  isSubmitting = false,
}) {
  const { accounts } = useAccounts();
  const [formData, setFormData] = useState(() =>
    withPurchaseTotals(initialData || createEmptyPurchase())
  );
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData(withPurchaseTotals(initialData));
    }
  }, [initialData]);

  const supplierOptions = useMemo(
    () =>
      accounts
        .filter((account) => account.accountType === ACCOUNT_TYPES.SUPPLIER)
        .map((account) => ({
          value: String(account.id),
          label: getAccountDisplayName(account),
        })),
    [accounts]
  );

  const updateHeader = (field, value) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'supplierId') {
        const supplier = accounts.find((account) => String(account.id) === String(value));
        next.supplierName = supplier ? getAccountDisplayName(supplier) : '';
      }
      return next;
    });
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const updateItem = (index, item) => {
    setFormData((prev) => {
      const items = [...prev.items];
      items[index] = item;
      return withPurchaseTotals({ ...prev, items });
    });
  };

  const addItem = () => {
    setFormData((prev) =>
      withPurchaseTotals({
        ...prev,
        items: [...prev.items, createEmptyPurchaseItem()],
      })
    );
  };

  const removeItem = (index) => {
    setFormData((prev) => {
      if (prev.items.length <= 1) return prev;
      const items = prev.items.filter((_, i) => i !== index);
      return withPurchaseTotals({ ...prev, items });
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validation = validatePurchaseForm(formData);
    setErrors(validation.errors);
    if (!validation.isValid) return;

    const payload = withPurchaseTotals(formData);
    await onSubmit(payload);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <Card title="Purchase Details" subtitle="Bill header information">
        <div className={styles.headerGrid}>
          <Input
            label="Purchase No"
            name="purchaseNo"
            value={formData.purchaseNo || (mode === 'create' ? 'Auto-generated on save' : '')}
            disabled
          />
          <Input
            label="Purchase Date"
            name="purchaseDate"
            type="date"
            value={formData.purchaseDate || ''}
            onChange={(e) => updateHeader('purchaseDate', e.target.value)}
            required
            error={errors.purchaseDate}
          />
          <Select
            label="Supplier"
            name="supplierId"
            options={supplierOptions}
            value={formData.supplierId ? String(formData.supplierId) : ''}
            onChange={(e) => updateHeader('supplierId', e.target.value)}
            required
            placeholder="Select supplier"
            error={errors.supplierId}
          />
          <Select
            label="Status"
            name="status"
            options={statusOptions}
            value={formData.status || PURCHASE_STATUS.DRAFT}
            onChange={(e) => updateHeader('status', e.target.value)}
            required
          />
          <Input
            label="Notes"
            name="notes"
            value={formData.notes || ''}
            onChange={(e) => updateHeader('notes', e.target.value)}
            multiline
            className={styles.full}
            placeholder="Optional purchase notes"
          />
        </div>
      </Card>

      <Card padding="md">
        <div className={styles.itemsHeader}>
          <div>
            <h3 className={styles.itemsTitle}>Purchase Items</h3>
            <p className={styles.itemsSubtitle}>
              Tag, weights, touch, wastage, fine, rate, and charges
            </p>
          </div>
          <Button type="button" variant="outline" onClick={addItem}>
            <Plus size={16} />
            Add Item
          </Button>
        </div>

        {errors.items && <p className={styles.itemsError}>{errors.items}</p>}

        <div className={styles.itemsList}>
          {formData.items.map((item, index) => (
            <PurchaseItemForm
              key={item.id}
              index={index}
              item={item}
              onChange={(nextItem) => updateItem(index, nextItem)}
              onRemove={() => removeItem(index)}
              canRemove={formData.items.length > 1}
              errors={errors}
            />
          ))}
        </div>

        <div className={styles.totals}>
          <div className={styles.totalCard}>
            <div className={styles.totalLabel}>Items</div>
            <div className={styles.totalValue}>{formData.totals.itemCount}</div>
          </div>
          <div className={styles.totalCard}>
            <div className={styles.totalLabel}>Total Gross</div>
            <div className={styles.totalValue}>{formatGrams(formData.totals.totalGross)}</div>
          </div>
          <div className={styles.totalCard}>
            <div className={styles.totalLabel}>Total Fine</div>
            <div className={styles.totalValue}>{formData.totals.totalFine.toFixed(3)} g</div>
          </div>
          <div className={styles.totalCard}>
            <div className={styles.totalLabel}>Bill Amount</div>
            <div className={styles.totalValue}>{formatCurrency(formData.totals.totalAmount)}</div>
          </div>
        </div>
      </Card>

      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? 'Saving...'
            : mode === 'edit'
              ? 'Update Purchase'
              : 'Save Purchase'}
        </Button>
      </div>
    </form>
  );
}
