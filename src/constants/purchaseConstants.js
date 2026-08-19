export const PURCHASE_STATUS = {
  DRAFT: 'draft',
  COMPLETED: 'completed',
};

export const PURCHASE_STATUS_LABELS = {
  draft: 'Draft',
  completed: 'Completed',
};

export const PARTY_TYPES = {
  SUPPLIER: 'supplier',
  CUSTOMER: 'customer',
};

export const PARTY_TYPE_OPTIONS = [
  { value: PARTY_TYPES.SUPPLIER, label: 'Supplier' },
  { value: PARTY_TYPES.CUSTOMER, label: 'Customer' },
];

export const METAL_TYPES = {
  GOLD: 'gold',
  SILVER: 'silver',
  STONE: 'stone',
};

export const METAL_TYPE_OPTIONS = [
  { value: METAL_TYPES.GOLD, label: 'Gold' },
  { value: METAL_TYPES.SILVER, label: 'Silver' },
  { value: METAL_TYPES.STONE, label: 'Stone / Diamond' },
];

export const METAL_TYPE_LABELS = {
  gold: 'Gold',
  silver: 'Silver',
  stone: 'Stone / Diamond',
};

export const WASTAGE_MODES = {
  PERCENT: 'percent',
  GRAM: 'gram',
};

/** Labour charge calculation modes */
export const LABOUR_MODES = {
  /** Gross weight (g) × rate per gram */
  PER_GRAM: 'per_gram',
  /** % of metal/total amount (before labour) */
  PERCENT: 'percent',
  /** Flat amount for the item */
  PER_ITEM: 'per_item',
};

export const LABOUR_MODE_OPTIONS = [
  { value: LABOUR_MODES.PER_GRAM, label: '₹/g', title: 'On gross weight × per gram' },
  { value: LABOUR_MODES.PERCENT, label: '%', title: 'Total amount %' },
  { value: LABOUR_MODES.PER_ITEM, label: 'Item', title: 'Per item wise' },
];

export const ITEM_LOCATION_OPTIONS = [
  'Tray No 1',
  'Tray No 2',
  'Tray No 3',
  'Box Number 1',
  'Box Number 2',
  'Box Number 3',
  'Counter 1',
  'Counter 2',
  'Safe A',
  'Safe B',
];

/** Less weight type options on gold items */
export const LESS_WEIGHT_TYPES = {
  BLACK_BEADS: 'black_beads',
  STONE: 'stone',
  DIAMOND: 'diamond',
};

export const LESS_WEIGHT_TYPE_OPTIONS = [
  { value: LESS_WEIGHT_TYPES.BLACK_BEADS, label: 'Black Beads' },
  { value: LESS_WEIGHT_TYPES.STONE, label: 'Stone' },
  { value: LESS_WEIGHT_TYPES.DIAMOND, label: 'Diamond' },
];

export const LESS_WEIGHT_TYPE_LABELS = {
  [LESS_WEIGHT_TYPES.BLACK_BEADS]: 'Black Beads',
  [LESS_WEIGHT_TYPES.STONE]: 'Stone',
  [LESS_WEIGHT_TYPES.DIAMOND]: 'Diamond',
};

export const STONE_SHAPE_OPTIONS = [
  'Round Brilliant',
  'Princess',
  'Oval',
  'Pear',
  'Emerald Cut',
  'Marquise',
  'Cushion',
  'Other',
];

export const STONE_CLARITY_OPTIONS = [
  'FL',
  'IF',
  'VVS1',
  'VVS2',
  'VS1',
  'VS2',
  'SI1',
  'SI2',
  'I1',
  'Other',
];

export const STONE_RATE_MODES = {
  PER_CARAT: 'per_carat',
  PER_PCS: 'per_pcs',
  FLAT: 'flat',
};

export const STONE_RATE_MODE_OPTIONS = [
  { value: STONE_RATE_MODES.PER_CARAT, label: 'Per Carat' },
  { value: STONE_RATE_MODES.PER_PCS, label: 'Per Piece' },
  { value: STONE_RATE_MODES.FLAT, label: 'Flat Amount' },
];

export const STONE_LAB_OPTIONS = [
  'None',
  'GIA',
  'IGI',
  'HRD',
  'SGL',
  'Other',
];

export const CARAT_TO_GRAM = 0.2;

export function createEmptyLessWeightEntry(overrides = {}) {
  return {
    id: `lw-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    lessType: LESS_WEIGHT_TYPES.DIAMOND,
    stoneType: 'Diamond',
    shapeCut: 'Round Brilliant',
    color: '',
    clarity: 'FL',
    pcs: 1,
    caratWeight: '',
    sieveSize: '',
    rateMode: STONE_RATE_MODES.PER_CARAT,
    purchaseRate: '',
    discountPercent: 0,
    totalStoneValue: 0,
    labName: 'None',
    certificateNumber: '',
    cutGrade: '',
    jewelleryGrossWeight: '',
    stoneWtGrams: 0,
    netGoldWeight: 0,
    lotNumber: '',
    barcode: '',
    weightGrams: 0,
    ...overrides,
  };
}

export const GOLD_STAMP_OPTIONS = [
  '24K / 999',
  '22K / 916',
  '18K / 750',
  '14K / 585',
  'Other',
];

export const SILVER_STAMP_OPTIONS = [
  'Silver 999',
  'Silver 925',
  'Other',
];

export const STONE_STAMP_OPTIONS = [
  'Diamond',
  'Ruby',
  'Emerald',
  'Sapphire',
  'Other Stone',
];

/** @deprecated use GOLD_STAMP_OPTIONS / metal-specific lists */
export const STAMP_PURITY_OPTIONS = [
  ...GOLD_STAMP_OPTIONS.filter((o) => o !== 'Other'),
  ...SILVER_STAMP_OPTIONS.filter((o) => o !== 'Other'),
  'Other',
];

/** Tik 99.50 label / display purity. */
export const FINE_9950 = 99.5;

/** Tik factor: updated fine = fine / 0.9950 */
export const TIK_9950_FACTOR = 0.995;

export const PURCHASE_ACTIONS = [
  { id: 'receipt', key: '1', label: '1-Receipt (+)' },
  { id: 'payment', key: '2', label: '2-Payment (-)' },
  { id: 'adjust', key: '3', label: '3-Adjust' },
  { id: 'metalReceipt', key: '4', label: '4-Metal Rcpt.' },
  { id: 'metalPaid', key: '5', label: '5-Metal Paid' },
  { id: 'goldBhav', key: '6', label: '6-Gold Bhav' },
  { id: 'silverBhav', key: '7', label: '7-Silv Bhav' },
  { id: 'transfer', key: '8', label: '8-Transfer' },
  { id: 'balAdjust', key: '9', label: '9-Bal. Adjust' },
  { id: 'commission', key: '0', label: '0-Commission' },
];

export const PAYMENT_MODES = ['Cash', 'Bank', 'UPI', 'Cheque', 'Other'];

export const ADJUST_TYPES = [
  { value: 'debit', label: 'Debit (+)' },
  { value: 'credit', label: 'Credit (−)' },
];

export function createEmptyPurchaseActions(overrides = {}) {
  return {
    receipts: [],
    payments: [],
    adjusts: [],
    metalReceipts: [],
    metalPaids: [],
    goldBhav: '',
    silverBhav: '',
    transfers: [],
    balAdjusts: [],
    commissions: [],
    ornaments: [],
    narration: '',
    ...overrides,
  };
}

export function getStampOptionsForMetal(metalType) {
  if (metalType === METAL_TYPES.SILVER) return SILVER_STAMP_OPTIONS;
  if (metalType === METAL_TYPES.STONE) return STONE_STAMP_OPTIONS;
  return GOLD_STAMP_OPTIONS;
}

export function createEmptyPurchaseItem(overrides = {}) {
  return {
    id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    tagNo: '',
    images: [],
    itemName: '',
    metalType: METAL_TYPES.GOLD,
    stampPurity: '',
    pcs: 1,
    grossWeight: '',
    lessWeight: '',
    lessWeightEntries: [],
    netWeight: 0,
    /** Silver: weight in kg (user-defined). */
    weightKg: '',
    touch: '',
    wastageMode: WASTAGE_MODES.PERCENT,
    wastagePercent: '',
    wastageGram: '',
    touchWastageTotal: 0,
    isFine9950: false,
    finePurity: 0,
    fine: 0,
    rate: '',
    labourMode: LABOUR_MODES.PER_ITEM,
    labourCharge: '',
    labourAmount: 0,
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
    partyType: PARTY_TYPES.SUPPLIER,
    partyId: '',
    partyName: '',
    /** legacy aliases kept in sync for older screens */
    supplierId: '',
    supplierName: '',
    notes: '',
    status: PURCHASE_STATUS.DRAFT,
    items: [],
    actions: createEmptyPurchaseActions(),
    totals: {
      itemCount: 0,
      totalPcs: 0,
      totalGross: 0,
      totalLess: 0,
      totalNet: 0,
      totalFine: 0,
      totalAmount: 0,
      goldBhav: 0,
      silverBhav: 0,
      cashBalance: 0,
      metalFineBalance: 0,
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

/** Normalize older purchases that only had supplierId. */
export function normalizePurchase(purchase) {
  if (!purchase) return purchase;
  const partyType = purchase.partyType || PARTY_TYPES.SUPPLIER;
  const partyId = purchase.partyId || purchase.supplierId || '';
  const partyName = purchase.partyName || purchase.supplierName || '';
  return {
    ...purchase,
    partyType,
    partyId,
    partyName,
    supplierId: partyId,
    supplierName: partyName,
    actions: createEmptyPurchaseActions(purchase.actions || {}),
    items: (purchase.items || []).map((item) => ({
      ...item,
      metalType: item.metalType || METAL_TYPES.GOLD,
      weightKg: item.weightKg ?? '',
      finePurity: item.finePurity ?? 0,
      labourMode: item.labourMode || LABOUR_MODES.PER_ITEM,
      labourAmount: item.labourAmount ?? 0,
      lessWeightEntries: item.lessWeightEntries || [],
    })),
  };
}
