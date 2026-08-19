import { useEffect, useMemo, useState } from 'react';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import Dialog from '../ui/Dialog';
import PurchaseItemForm from './PurchaseItemForm';
import PurchaseItemsGrid from './PurchaseItemsGrid';
import PurchaseSummaryBar from './PurchaseSummaryBar';
import PurchaseFooterPanel from './PurchaseFooterPanel';
import ReceiptDrawer from './drawers/ReceiptDrawer';
import PaymentDrawer from './drawers/PaymentDrawer';
import AdjustDrawer from './drawers/AdjustDrawer';
import { MetalReceiptDrawer, MetalPaidDrawer } from './drawers/MetalTxnDrawers';
import { GoldBhavDrawer, SilverBhavDrawer } from './drawers/BhavDrawers';
import {
  TransferDrawer,
  BalAdjustDrawer,
  CommissionDrawer,
} from './drawers/ExtraActionDrawers';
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
import { formatBalance, formatCurrency } from '../../utils/formatters';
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
    withPurchaseTotals(normalizePurchase(initialData || createEmptyPurchase()))
  );
  const [draftItem, setDraftItem] = useState(() =>
    recalculatePurchaseItem(createEmptyPurchaseItem())
  );
  const [editingItemId, setEditingItemId] = useState(null);
  const [errors, setErrors] = useState({});
  const [draftErrors, setDraftErrors] = useState({});
  const [activeDrawer, setActiveDrawer] = useState(null);
  const [isItemDialogOpen, setIsItemDialogOpen] = useState(false);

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

  const selectedParty = useMemo(() => {
    if (!formData.partyId) return null;
    return accounts.find((account) => String(account.id) === String(formData.partyId)) || null;
  }, [accounts, formData.partyId]);

  const partyWallet = selectedParty?.openingBalance || null;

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
    setIsItemDialogOpen(false);
  };

  const openAddItemDialog = () => {
    setDraftItem(recalculatePurchaseItem(createEmptyPurchaseItem()));
    setEditingItemId(null);
    setDraftErrors({});
    setIsItemDialogOpen(true);
  };

  const handleSelectItem = (item) => {
    setDraftItem(recalculatePurchaseItem({ ...item }));
    setEditingItemId(item.id);
    setDraftErrors({});
    setIsItemDialogOpen(true);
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
      setIsItemDialogOpen(false);
    }
  };

  const handleClearDraft = () => {
    setDraftItem(recalculatePurchaseItem(createEmptyPurchaseItem()));
    setEditingItemId(null);
    setDraftErrors({});
  };

  const closeItemDialog = () => {
    setIsItemDialogOpen(false);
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
    setActiveDrawer(actionId);
  };

  const closeDrawer = () => setActiveDrawer(null);
  const partyLabel = partyType === PARTY_TYPES.CUSTOMER ? 'Customer' : 'Supplier';
  const actions = createEmptyPurchaseActions(formData.actions || {});
  const dialogTitle =
    PURCHASE_ACTIONS.find((action) => action.id === activeDrawer)?.label || 'Action';

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <section className={styles.panel}>
        <div className={styles.panelTitle}>Purchase Details</div>
        <div className={styles.headerGrid}>
          <Input
            label="Purchase No"
            name="purchaseNo"
            value={formData.purchaseNo || (mode === 'create' ? 'Auto on save' : '')}
            disabled
          />
          <Input
            label="Date"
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
            className={styles.notesField}
            placeholder="Optional notes"
          />
        </div>
        {partyWallet && (
          <div className={styles.walletBar} aria-label={`${partyLabel} wallet`}>
            <div className={styles.walletTitle}>{partyLabel} Wallet</div>
            <div className={styles.walletItem}>
              <span>Gold</span>
              <strong>
                {formatBalance(partyWallet.gold?.value, partyWallet.gold?.type)}
              </strong>
            </div>
            <div className={styles.walletItem}>
              <span>Silver</span>
              <strong>
                {formatBalance(partyWallet.silver?.value, partyWallet.silver?.type)}
              </strong>
            </div>
            <div className={styles.walletItem}>
              <span>Amount</span>
              <strong>
                {formatCurrency(partyWallet.amount?.value)}{' '}
                {(partyWallet.amount?.type || 'dr').toUpperCase()}
              </strong>
            </div>
          </div>
        )}
      </section>

      <section className={styles.panel}>
        <div className={styles.itemsHeader}>
          <div className={styles.panelTitle}>Purchase Items</div>
          <Button type="button" size="sm" onClick={openAddItemDialog}>
            Add Purchase Item
          </Button>
        </div>
        {errors.items && <p className={styles.itemsError}>{errors.items}</p>}
        <PurchaseItemsGrid
          items={formData.items}
          selectedId={editingItemId}
          onSelect={handleSelectItem}
          onDelete={handleDeleteItem}
        />
        <PurchaseSummaryBar totals={formData.totals} />
        <PurchaseFooterPanel
          actions={actions}
          totals={formData.totals}
          activeAction={activeDrawer}
          onAction={handleAction}
        />
      </section>

      <div className={styles.actions}>
        <Button type="button" variant="secondary" size="sm" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={isSubmitting}>
          {isSubmitting
            ? 'Saving...'
            : mode === 'edit'
              ? 'Update Purchase'
              : 'Save Purchase'}
        </Button>
      </div>

      <Dialog
        isOpen={isItemDialogOpen}
        onClose={closeItemDialog}
        title={editingItemId ? 'Edit Purchase Item' : 'Add Purchase Item'}
        size="xl"
      >
        <div className={styles.itemDialogBody}>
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
            <Button type="button" variant="secondary" size="sm" onClick={closeItemDialog}>
              Cancel
            </Button>
            {editingItemId && (
              <Button type="button" variant="secondary" size="sm" onClick={handleClearDraft}>
                Clear
              </Button>
            )}
            <Button type="button" size="sm" onClick={handleAddOrUpdateItem}>
              {editingItemId ? 'Update Item' : 'Save Item'}
            </Button>
          </div>
        </div>
      </Dialog>

      <Dialog
        isOpen={Boolean(activeDrawer)}
        title={dialogTitle}
        onClose={closeDrawer}
        size="md"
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
        {activeDrawer === 'transfer' && (
          <TransferDrawer
            entries={actions.transfers}
            onClose={closeDrawer}
            onSave={(entry) =>
              updateActions((prev) => ({
                ...prev,
                transfers: [...prev.transfers, entry],
              }))
            }
          />
        )}
        {activeDrawer === 'balAdjust' && (
          <BalAdjustDrawer
            entries={actions.balAdjusts}
            onClose={closeDrawer}
            onSave={(entry) =>
              updateActions((prev) => ({
                ...prev,
                balAdjusts: [...prev.balAdjusts, entry],
              }))
            }
          />
        )}
        {activeDrawer === 'commission' && (
          <CommissionDrawer
            entries={actions.commissions}
            onClose={closeDrawer}
            onSave={(entry) =>
              updateActions((prev) => ({
                ...prev,
                commissions: [...prev.commissions, entry],
              }))
            }
          />
        )}
      </Dialog>
    </form>
  );
}
