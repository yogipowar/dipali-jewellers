export const PURCHASE_STATUS = {
  DRAFT: 'draft',
  COMPLETED: 'completed',
};

export const PURCHASE_STATUS_LABELS = {
  draft: 'Draft',
  completed: 'Completed',
};

export const WASTAGE_MODES = {
  PERCENT: 'percent',
  GRAM: 'gram',
};

export const STAMP_PURITY_OPTIONS = [
  '24K / 999',
  '22K / 916',
  '18K / 750',
  '14K / 585',
  'Silver 999',
  'Silver 925',
  'Other',
];

export const FINE_9950 = 99.5;

export function createEmptyPurchaseItem(overrides = {}) {
  return {
    id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    tagNo: '',
    images: [],
    itemName: '',
    stampPurity: '',
    pcs: 1,
    grossWeight: '',
    lessWeight: '',
    netWeight: 0,
    touch: '',
    wastageMode: WASTAGE_MODES.PERCENT,
    wastagePercent: '',
    wastageGram: '',
    touchWastageTotal: 0,
    isFine9950: false,
    fine: 0,
    rate: '',
    labourCharge: '',
    hallmarkCharge: '',
    totalAmount: 0,
    huidNumber: '',
    itemLocation: '',
    ...overrides,
  };
}

export function createEmptyPurchase(overrides = {}) {
  const today = new Date().toISOString().slice(0, 10);
  return {
    id: null,
    purchaseNo: '',
    purchaseDate: today,
    supplierId: '',
    supplierName: '',
    notes: '',
    status: PURCHASE_STATUS.DRAFT,
    items: [createEmptyPurchaseItem()],
    totals: {
      itemCount: 0,
      totalGross: 0,
      totalNet: 0,
      totalFine: 0,
      totalAmount: 0,
    },
    createdAt: null,
    updatedAt: null,
    ...overrides,
  };
}

export function generatePurchaseNo(existing = []) {
  const year = new Date().getFullYear();
  const seq = existing.length + 1;
  return `PUR-${year}-${String(seq).padStart(3, '0')}`;
}
