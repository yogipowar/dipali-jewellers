import { useEffect, useMemo, useState } from 'react';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import PurchaseItemForm from './PurchaseItemForm';
import PurchaseItemsGrid from './PurchaseItemsGrid';
import PurchaseSummaryBar from './PurchaseSummaryBar';
import PurchaseActionBar from './PurchaseActionBar';
import PurchaseActionDrawer from './PurchaseActionDrawer';
import ReceiptDrawer from './drawers/ReceiptDrawer';
import PaymentDrawer from './drawers/PaymentDrawer';
import AdjustDrawer from './drawers/AdjustDrawer';
import { MetalReceiptDrawer, MetalPaidDrawer } from './drawers/MetalTxnDrawers';
import { GoldBhavDrawer, SilverBhavDrawer } from './drawers/BhavDrawers';
import OrnamentDrawer from './drawers/OrnamentDrawer';
import NarrationDrawer from './drawers/NarrationDrawer';
import { useAccounts } from '../../context/AccountsContext';
import {
  ACCOUNT_TYPES,
  getAccountDisplayName,
} from '../../constants/accountConstants';
import {
  PARTY_TYPE_OPTIONS,
  PARTY_TYPES,
  PURCHASE_ACTIONS,
  PURCHASE_STATUS,
  PURCHASE_STATUS_LABELS,
  createEmptyPurchase,
  createEmptyPurchaseActions,
  createEmptyPurchaseItem,
  normalizePurchase,
} from '../../constants/purchaseConstants';
import {
  recalculatePurchaseItem,
  validatePurchaseForm,
  validatePurchaseItem,
  withPurchaseTotals,
} from '../../utils/purchaseCalculations';
import styles from './PurchaseForm.module.css';

const statusOptions = Object.entries(PURCHASE_STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}));

const DRAWER_TITLES = Object.fromEntries(
  PURCHASE_ACTIONS.map((action) => [action.id, action.label])
);

export default function PurchaseForm({
  initialData,
  mode = 'create',
  onSubmit,
  onCancel,
  isSubmitting = false,
}) {
  const { accounts } = useAccounts();
  const [formData, setFormData] = useState(() =>
    withPurchaseTotals(normalizePurchase(initialData || createEmptyPurchase()))
  );
  const [draftItem, setDraftItem] = useState(() =>
    recalculatePurchaseItem(createEmptyPurchaseItem())
  );
  const [editingItemId, setEditingItemId] = useState(null);
  const [errors, setErrors] = useState({});
  const [draftErrors, setDraftErrors] = useState({});
  const [activeDrawer, setActiveDrawer] = useState(null);

  useEffect(() => {
    if (initialData) {
      const next = withPurchaseTotals(normalizePurchase(initialData));
      setFormData(next);
      setDraftItem(recalculatePurchaseItem(createEmptyPurchaseItem()));
      setEditingItemId(null);
    }
  }, [initialData]);

  const partyType = formData.partyType || PARTY_TYPES.SUPPLIER;

  const partyOptions = useMemo(() => {
    const type =
      partyType === PARTY_TYPES.CUSTOMER
        ? ACCOUNT_TYPES.CUSTOMER
        : ACCOUNT_TYPES.SUPPLIER;

    return accounts
      .filter((account) => account.accountType === type)
      .map((account) => ({
        value: String(account.id),
        label: getAccountDisplayName(account),
      }));
  }, [accounts, partyType]);

  const updateHeader = (field, value) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };

      if (field === 'partyType') {
        next.partyId = '';
        next.partyName = '';
        next.supplierId = '';
        next.supplierName = '';
      }

      if (field === 'partyId') {
        const party = accounts.find((account) => String(account.id) === String(value));
        const name = party ? getAccountDisplayName(party) : '';
        next.partyName = name;
        next.supplierId = value;
        next.supplierName = name;
      }

      return withPurchaseTotals(next);
    });
    setErrors((prev) => ({
      ...prev,
      [field]: undefined,
      partyId: field === 'partyType' ? undefined : prev.partyId,
    }));
  };

  const updateActions = (updater) => {
    setFormData((prev) => {
      const actions = createEmptyPurchaseActions(prev.actions || {});
      const nextActions = typeof updater === 'function' ? updater(actions) : updater;
      return withPurchaseTotals({ ...prev, actions: nextActions });
    });
  };

  const handleAddOrUpdateItem = () => {
    const validation = validatePurchaseItem(draftItem, 'draft');
    setDraftErrors(validation.errors);
    if (!validation.isValid) return;

    const prepared = recalculatePurchaseItem(draftItem);

    setFormData((prev) => {
      let items;
      if (editingItemId) {
        items = prev.items.map((item) =>
          item.id === editingItemId ? { ...prepared, id: editingItemId } : item
        );
      } else {
        items = [...prev.items, prepared];
      }
      return withPurchaseTotals({ ...prev, items });
    });

    setDraftItem(recalculatePurchaseItem(createEmptyPurchaseItem()));
    setEditingItemId(null);
    setDraftErrors({});
    setErrors((prev) => ({ ...prev, items: undefined }));
  };

  const handleSelectItem = (item) => {
    setDraftItem(recalculatePurchaseItem({ ...item }));
    setEditingItemId(item.id);
    setDraftErrors({});
  };

  const handleDeleteItem = (itemId) => {
    setFormData((prev) =>
      withPurchaseTotals({
        ...prev,
        items: prev.items.filter((item) => item.id !== itemId),
      })
    );
    if (editingItemId === itemId) {
      setDraftItem(recalculatePurchaseItem(createEmptyPurchaseItem()));
      setEditingItemId(null);
    }
  };

  const handleClearDraft = () => {
    setDraftItem(recalculatePurchaseItem(createEmptyPurchaseItem()));
    setEditingItemId(null);
    setDraftErrors({});
  };

  const handleSubmit = async (event) => {
    event?.preventDefault?.();
    const validation = validatePurchaseForm(formData);
    setErrors(validation.errors);
    if (!validation.isValid) return;
    await onSubmit(withPurchaseTotals(formData));
  };

  const handleAction = (actionId) => {
    if (actionId === 'printSave') {
      handleSubmit();
      return;
    }
    setActiveDrawer(actionId);
  };

  const closeDrawer = () => setActiveDrawer(null);
  const partyLabel = partyType === PARTY_TYPES.CUSTOMER ? 'Customer' : 'Supplier';
  const actions = createEmptyPurchaseActions(formData.actions || {});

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
            label="Party Type"
            name="partyType"
            options={PARTY_TYPE_OPTIONS}
            value={partyType}
            onChange={(e) => updateHeader('partyType', e.target.value)}
            required
            error={errors.partyType}
          />
          <Select
            label={partyLabel}
            name="partyId"
            options={partyOptions}
            value={formData.partyId ? String(formData.partyId) : ''}
            onChange={(e) => updateHeader('partyId', e.target.value)}
            required
            placeholder={`Select ${partyLabel.toLowerCase()}`}
            error={errors.partyId || errors.supplierId}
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

      <Card
        title="Purchase Item Entry"
        subtitle={
          editingItemId
            ? 'Editing selected table row — update then click Update Item'
            : 'Fill fields and click Add Item to push into the table'
        }
      >
        <PurchaseItemForm
          index={0}
          item={draftItem}
          variant="editor"
          onChange={setDraftItem}
          errors={Object.fromEntries(
            Object.entries(draftErrors).map(([key, value]) => [
              key.replace(/^draft\./, 'items.0.'),
              value,
            ])
          )}
        />
        <div className={styles.itemActions}>
          {editingItemId && (
            <Button type="button" variant="secondary" onClick={handleClearDraft}>
              Clear / New
            </Button>
          )}
          <Button type="button" onClick={handleAddOrUpdateItem}>
            {editingItemId ? 'Update Item' : 'Add Item'}
          </Button>
        </div>
      </Card>

      <Card title="Submitted Items" subtitle="Click a row to edit in the form above">
        {errors.items && <p className={styles.itemsError}>{errors.items}</p>}
        <PurchaseItemsGrid
          items={formData.items}
          selectedId={editingItemId}
          onSelect={handleSelectItem}
          onDelete={handleDeleteItem}
        />
        <PurchaseSummaryBar totals={formData.totals} />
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

      <PurchaseActionBar onAction={handleAction} />

      <PurchaseActionDrawer
        isOpen={Boolean(activeDrawer)}
        title={DRAWER_TITLES[activeDrawer] || 'Action'}
        onClose={closeDrawer}
      >
        {activeDrawer === 'receipt' && (
          <ReceiptDrawer
            entries={actions.receipts}
            onClose={closeDrawer}
            onSave={(entry) =>
              updateActions((prev) => ({
                ...prev,
                receipts: [...prev.receipts, entry],
              }))
            }
          />
        )}
        {activeDrawer === 'payment' && (
          <PaymentDrawer
            entries={actions.payments}
            onClose={closeDrawer}
            onSave={(entry) =>
              updateActions((prev) => ({
                ...prev,
                payments: [...prev.payments, entry],
              }))
            }
          />
        )}
        {activeDrawer === 'adjust' && (
          <AdjustDrawer
            entries={actions.adjusts}
            onClose={closeDrawer}
            onSave={(entry) =>
              updateActions((prev) => ({
                ...prev,
                adjusts: [...prev.adjusts, entry],
              }))
            }
          />
        )}
        {activeDrawer === 'metalReceipt' && (
          <MetalReceiptDrawer
            entries={actions.metalReceipts}
            onClose={closeDrawer}
            onSave={(entry) =>
              updateActions((prev) => ({
                ...prev,
                metalReceipts: [...prev.metalReceipts, entry],
              }))
            }
          />
        )}
        {activeDrawer === 'metalPaid' && (
          <MetalPaidDrawer
            entries={actions.metalPaids}
            onClose={closeDrawer}
            onSave={(entry) =>
              updateActions((prev) => ({
                ...prev,
                metalPaids: [...prev.metalPaids, entry],
              }))
            }
          />
        )}
        {activeDrawer === 'goldBhav' && (
          <GoldBhavDrawer
            value={actions.goldBhav}
            onClose={closeDrawer}
            onSave={(value) =>
              updateActions((prev) => ({
                ...prev,
                goldBhav: value,
              }))
            }
          />
        )}
        {activeDrawer === 'silverBhav' && (
          <SilverBhavDrawer
            value={actions.silverBhav}
            onClose={closeDrawer}
            onSave={(value) =>
              updateActions((prev) => ({
                ...prev,
                silverBhav: value,
              }))
            }
          />
        )}
        {activeDrawer === 'ornament' && (
          <OrnamentDrawer
            entries={actions.ornaments}
            onClose={closeDrawer}
            onSave={(entry) =>
              updateActions((prev) => ({
                ...prev,
                ornaments: [...prev.ornaments, entry],
              }))
            }
          />
        )}
        {activeDrawer === 'narration' && (
          <NarrationDrawer
            value={actions.narration}
            onClose={closeDrawer}
            onSave={(value) =>
              updateActions((prev) => ({
                ...prev,
                narration: value,
              }))
            }
          />
        )}
      </PurchaseActionDrawer>
    </form>
  );
}
