import {
  CARAT_TO_GRAM,
  LABOUR_MODES,
  LESS_WEIGHT_TYPES,
  METAL_TYPES,
  STONE_RATE_MODES,
  TIK_9950_FACTOR,
  WASTAGE_MODES,
} from '../constants/purchaseConstants';

function toNumber(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

function round(value, decimals = 2) {
  const factor = 10 ** decimals;
  return Math.round((toNumber(value) + Number.EPSILON) * factor) / factor;
}

export function calculateNetWeight(grossWeight, lessWeight) {
  return Math.max(toNumber(grossWeight) - toNumber(lessWeight), 0);
}

/** Carat → grams (1 ct = 0.2 g) */
export function caratToGrams(caratWeight) {
  return toNumber(caratWeight) * CARAT_TO_GRAM;
}

export function calculateStoneTotalValue(entry) {
  const rate = toNumber(entry.purchaseRate);
  const discount = toNumber(entry.discountPercent);
  const carat = toNumber(entry.caratWeight);
  const pcs = toNumber(entry.pcs) || 1;
  const mode = entry.rateMode || STONE_RATE_MODES.PER_CARAT;

  let base = 0;
  if (mode === STONE_RATE_MODES.PER_CARAT) base = carat * rate;
  else if (mode === STONE_RATE_MODES.PER_PCS) base = pcs * rate;
  else base = rate;

  return Math.max(base * (1 - discount / 100), 0);
}

export function recalculateLessWeightEntry(entry, jewelleryGrossWeight = '') {
  const lessType = entry.lessType || LESS_WEIGHT_TYPES.DIAMOND;
  const gross = toNumber(
    entry.jewelleryGrossWeight !== '' && entry.jewelleryGrossWeight != null
      ? entry.jewelleryGrossWeight
      : jewelleryGrossWeight
  );

  if (lessType === LESS_WEIGHT_TYPES.BLACK_BEADS) {
    const weightGrams = toNumber(entry.weightGrams || entry.caratWeight);
    const rate = toNumber(entry.purchaseRate);
    const pcs = toNumber(entry.pcs) || 1;
    const totalStoneValue =
      entry.rateMode === STONE_RATE_MODES.FLAT ? rate : rate * pcs;
    return {
      ...entry,
      lessType,
      rateMode: entry.rateMode || STONE_RATE_MODES.PER_PCS,
      stoneWtGrams: round(weightGrams, 3),
      weightGrams: round(weightGrams, 3),
      totalStoneValue: round(totalStoneValue, 2),
      netGoldWeight: round(Math.max(gross - weightGrams, 0), 3),
      jewelleryGrossWeight:
        entry.jewelleryGrossWeight !== '' && entry.jewelleryGrossWeight != null
          ? entry.jewelleryGrossWeight
          : jewelleryGrossWeight,
    };
  }

  const stoneWtGrams = caratToGrams(entry.caratWeight);
  const totalStoneValue = calculateStoneTotalValue(entry);

  return {
    ...entry,
    lessType,
    stoneWtGrams: round(stoneWtGrams, 3),
    weightGrams: round(stoneWtGrams, 3),
    totalStoneValue: round(totalStoneValue, 2),
    netGoldWeight: round(Math.max(gross - stoneWtGrams, 0), 3),
    jewelleryGrossWeight:
      entry.jewelleryGrossWeight !== '' && entry.jewelleryGrossWeight != null
        ? entry.jewelleryGrossWeight
        : jewelleryGrossWeight,
  };
}

export function sumLessWeightGrams(entries = []) {
  return (entries || []).reduce((sum, row) => sum + toNumber(row.weightGrams || row.stoneWtGrams), 0);
}

export function sumLessWeightStoneValue(entries = []) {
  return (entries || []).reduce((sum, row) => sum + toNumber(row.totalStoneValue), 0);
}

export function resolveWastagePercent(item) {
  const net = calculateNetWeight(item.grossWeight, item.lessWeight);

  if (item.wastageMode === WASTAGE_MODES.GRAM) {
    if (net <= 0) return 0;
    return (toNumber(item.wastageGram) / net) * 100;
  }

  return toNumber(item.wastagePercent);
}

/**
 * Base purity for fine: touch + wastage %
 * (Tik 99.50 does not change purity — it adjusts fine after.)
 */
export function calculateFinePurity(item) {
  const wastage = resolveWastagePercent(item);
  return toNumber(item.touch) + wastage;
}

export function calculateTouchWastageTotal(item) {
  return calculateFinePurity(item);
}

/** When Tik 99.50 is on: updated fine = fine / 0.9950 only */
export function applyTikFine(fine, item) {
  if (!item?.isFine9950) return fine;
  return fine / TIK_9950_FACTOR;
}

/** Gold fine in grams: Net × FinePurity / 100, then Tik if checked */
export function calculateGoldFine(item) {
  const net = calculateNetWeight(item.grossWeight, item.lessWeight);
  const purity = calculateFinePurity(item);
  const fine = (net * purity) / 100;
  return applyTikFine(fine, item);
}

/**
 * Silver fine in kg: WeightKg × (touch + wastage%) / 100, then Tik if checked
 */
export function calculateSilverFine(item) {
  const weightKg = toNumber(item.weightKg);
  const purity = toNumber(item.touch) + toNumber(item.wastagePercent);
  const fine = (weightKg * purity) / 100;
  return applyTikFine(fine, item);
}

export function calculateFine(item) {
  const metal = item.metalType || METAL_TYPES.GOLD;
  if (metal === METAL_TYPES.SILVER) return calculateSilverFine(item);
  if (metal === METAL_TYPES.STONE) return 0;
  return calculateGoldFine(item);
}

/** Metal value before labour / hallmark */
export function calculateMetalBaseAmount(item, fine = calculateFine(item)) {
  const metal = item.metalType || METAL_TYPES.GOLD;
  const rate = toNumber(item.rate);

  if (metal === METAL_TYPES.SILVER) {
    return toNumber(item.weightKg) * rate;
  }
  if (metal === METAL_TYPES.STONE) {
    const qty = toNumber(item.pcs) || toNumber(item.grossWeight) || 0;
    return qty * rate;
  }
  return fine * rate;
}

/** Gross weight in grams used for labour per-gram mode */
export function resolveLabourGrossGrams(item) {
  const metal = item.metalType || METAL_TYPES.GOLD;
  if (metal === METAL_TYPES.SILVER) {
    return toNumber(item.weightKg) * 1000;
  }
  return toNumber(item.grossWeight);
}

/**
 * Labour modes:
 * 1) per_gram  → gross weight (g) × ₹/g
 * 2) percent   → metal amount × %
 * 3) per_item  → flat ₹ for the item
 */
export function calculateLabourAmount(item, metalBase = calculateMetalBaseAmount(item)) {
  const value = toNumber(item.labourCharge);
  const mode = item.labourMode || LABOUR_MODES.PER_ITEM;

  if (mode === LABOUR_MODES.PER_GRAM) {
    return resolveLabourGrossGrams(item) * value;
  }
  if (mode === LABOUR_MODES.PERCENT) {
    return (metalBase * value) / 100;
  }
  return value;
}

export function calculateItemTotalAmount(item, fine = calculateFine(item)) {
  const metalBase = calculateMetalBaseAmount(item, fine);
  const labour = calculateLabourAmount(item, metalBase);
  const hallmark = toNumber(item.hallmarkCharge);
  const stoneValue = sumLessWeightStoneValue(item.lessWeightEntries);
  return metalBase + labour + hallmark + stoneValue;
}

export function recalculatePurchaseItem(item) {
  const metal = item.metalType || METAL_TYPES.GOLD;
  const lessWeightEntries = (item.lessWeightEntries || []).map((entry) =>
    recalculateLessWeightEntry(entry, item.grossWeight)
  );
  const lessFromEntries = sumLessWeightGrams(lessWeightEntries);
  const lessWeight =
    lessWeightEntries.length > 0 ? lessFromEntries : toNumber(item.lessWeight);
  const itemWithLess = { ...item, lessWeightEntries, lessWeight };

  const netWeight = calculateNetWeight(itemWithLess.grossWeight, lessWeight);
  const wastagePercentResolved = resolveWastagePercent(itemWithLess);

  let finePurity = 0;
  let touchWastageTotal = 0;
  let fine = 0;

  if (metal === METAL_TYPES.GOLD) {
    finePurity = calculateFinePurity(itemWithLess);
    touchWastageTotal = finePurity;
    fine = calculateGoldFine(itemWithLess);
  } else if (metal === METAL_TYPES.SILVER) {
    finePurity = toNumber(item.touch) + toNumber(item.wastagePercent);
    touchWastageTotal = finePurity;
    fine = calculateSilverFine(itemWithLess);
  } else {
    finePurity = 0;
    touchWastageTotal = 0;
    fine = 0;
  }

  const metalBase = calculateMetalBaseAmount({ ...itemWithLess, metalType: metal }, fine);
  const labourAmount = calculateLabourAmount({ ...itemWithLess, metalType: metal }, metalBase);
  const stoneValue = sumLessWeightStoneValue(lessWeightEntries);
  const totalAmount =
    metalBase + labourAmount + toNumber(item.hallmarkCharge) + stoneValue;

  return {
    ...itemWithLess,
    metalType: metal,
    labourMode: item.labourMode || LABOUR_MODES.PER_ITEM,
    lessWeight: round(lessWeight, 3),
    lessWeightEntries,
    stoneValue: round(stoneValue, 2),
    netWeight: round(netWeight, 3),
    finePurity: round(finePurity, 3),
    touchWastageTotal: round(touchWastageTotal, 3),
    wastagePercentResolved: round(wastagePercentResolved, 3),
    fine: round(fine, 3),
    labourAmount: round(labourAmount, 2),
    totalAmount: round(totalAmount, 2),
  };
}

export function calculatePurchaseTotals(items = []) {
  return items.reduce(
    (acc, rawItem) => {
      const item = recalculatePurchaseItem(rawItem);
      const metal = item.metalType || METAL_TYPES.GOLD;
      acc.itemCount += 1;
      acc.totalPcs += toNumber(item.pcs) || 0;
      if (metal === METAL_TYPES.SILVER) {
        acc.totalGross += toNumber(item.weightKg);
        acc.totalLess += 0;
        acc.totalNet += toNumber(item.weightKg);
      } else if (metal === METAL_TYPES.STONE) {
        acc.totalGross += toNumber(item.grossWeight) || toNumber(item.pcs);
        acc.totalLess += 0;
        acc.totalNet += toNumber(item.pcs);
      } else {
        acc.totalGross += toNumber(item.grossWeight);
        acc.totalLess += toNumber(item.lessWeight);
        acc.totalNet += toNumber(item.netWeight);
      }
      acc.totalFine += toNumber(item.fine);
      acc.totalAmount += toNumber(item.totalAmount);
      return acc;
    },
    {
      itemCount: 0,
      totalPcs: 0,
      totalGross: 0,
      totalLess: 0,
      totalNet: 0,
      totalFine: 0,
      totalAmount: 0,
    }
  );
}

export function calculateActionBalances(purchase) {
  const actions = purchase.actions || {};
  const totals = purchase.totals || {};
  const billAmount = toNumber(totals.totalAmount);
  const itemFine = toNumber(totals.totalFine);

  const receiptTotal = (actions.receipts || []).reduce(
    (sum, row) => sum + toNumber(row.amount),
    0
  );
  const paymentTotal = (actions.payments || []).reduce(
    (sum, row) => sum + toNumber(row.amount),
    0
  );
  const adjustTotal = (actions.adjusts || []).reduce((sum, row) => {
    const amount = toNumber(row.amount);
    return row.type === 'credit' ? sum - amount : sum + amount;
  }, 0);
  const balAdjustTotal = (actions.balAdjusts || []).reduce((sum, row) => {
    const amount = toNumber(row.amount);
    return row.type === 'credit' ? sum - amount : sum + amount;
  }, 0);
  const commissionTotal = (actions.commissions || []).reduce(
    (sum, row) => sum + toNumber(row.amount),
    0
  );
  const transferAmount = (actions.transfers || []).reduce(
    (sum, row) => sum + toNumber(row.amount),
    0
  );
  const transferFine = (actions.transfers || []).reduce(
    (sum, row) => sum + toNumber(row.fine),
    0
  );
  const ornamentTotal = (actions.ornaments || []).reduce(
    (sum, row) => sum + toNumber(row.amount),
    0
  );

  const metalReceiptFine = (actions.metalReceipts || []).reduce(
    (sum, row) => sum + toNumber(row.fine),
    0
  );
  const metalPaidFine = (actions.metalPaids || []).reduce(
    (sum, row) => sum + toNumber(row.fine),
    0
  );

  const adjustmentFine = round(metalReceiptFine - metalPaidFine + transferFine, 3);
  const adjustmentAmount = round(
    adjustTotal + balAdjustTotal + commissionTotal + transferAmount,
    2
  );

  // Receipt adds to bill amount; Payment reduces from net total
  const billTotalAmount = round(billAmount + receiptTotal, 2);
  const cashBalance = round(
    billAmount + ornamentTotal + receiptTotal - paymentTotal + adjustmentAmount,
    2
  );
  const metalFineBalance = round(itemFine + metalReceiptFine - metalPaidFine + transferFine, 3);

  return {
    goldBhav: toNumber(actions.goldBhav),
    silverBhav: toNumber(actions.silverBhav),
    cashBalance,
    metalFineBalance,
    receiptTotal: round(receiptTotal, 2),
    paymentTotal: round(paymentTotal, 2),
    billTotalFine: round(itemFine, 3),
    billTotalAmount,
    adjustmentFine,
    adjustmentAmount,
    netFine: metalFineBalance,
    netAmount: cashBalance,
  };
}

export function withPurchaseTotals(purchase) {
  const items = (purchase.items || []).map(recalculatePurchaseItem);
  const totals = calculatePurchaseTotals(items);
  const partyId = purchase.partyId || purchase.supplierId || '';
  const partyName = purchase.partyName || purchase.supplierName || '';
  const next = {
    ...purchase,
    partyType: purchase.partyType || 'supplier',
    partyId,
    partyName,
    supplierId: partyId,
    supplierName: partyName,
    actions: purchase.actions || {},
    items,
    totals: {
      itemCount: totals.itemCount,
      totalPcs: totals.totalPcs,
      totalGross: round(totals.totalGross, 3),
      totalLess: round(totals.totalLess, 3),
      totalNet: round(totals.totalNet, 3),
      totalFine: round(totals.totalFine, 3),
      totalAmount: round(totals.totalAmount, 2),
    },
  };
  const balances = calculateActionBalances(next);
  next.totals = {
    ...next.totals,
    goldBhav: balances.goldBhav,
    silverBhav: balances.silverBhav,
    cashBalance: balances.cashBalance,
    metalFineBalance: balances.metalFineBalance,
    billTotalFine: balances.billTotalFine,
    billTotalAmount: balances.billTotalAmount,
    adjustmentFine: balances.adjustmentFine,
    adjustmentAmount: balances.adjustmentAmount,
    netFine: balances.netFine,
    netAmount: balances.netAmount,
    receiptTotal: balances.receiptTotal,
    paymentTotal: balances.paymentTotal,
  };
  return next;
}

export function validatePurchaseItem(item, prefix = 'draft') {
  const errors = {};
  const metal = item.metalType || METAL_TYPES.GOLD;

  if (!item.tagNo?.toString().trim()) {
    errors[`${prefix}.tagNo`] = 'Tag No is required';
  }
  if (!item.itemName?.toString().trim()) {
    errors[`${prefix}.itemName`] = 'Item name is required';
  }
  if (!item.metalType) {
    errors[`${prefix}.metalType`] = 'Metal type is required';
  }
  if (!item.stampPurity?.toString().trim()) {
    errors[`${prefix}.stampPurity`] = 'Stamp/Purity is required';
  }

  if (metal === METAL_TYPES.GOLD) {
    if (item.grossWeight === '' || item.grossWeight === null || Number(item.grossWeight) < 0) {
      errors[`${prefix}.grossWeight`] = 'Enter a valid gross weight';
    }
    if (Number(item.lessWeight) > Number(item.grossWeight || 0)) {
      errors[`${prefix}.lessWeight`] = 'Less weight cannot exceed gross weight';
    }
    if (item.touch === '' || item.touch === null || Number(item.touch) < 0) {
      errors[`${prefix}.touch`] = 'Touch is required';
    }
  }

  if (metal === METAL_TYPES.SILVER) {
    if (item.weightKg === '' || item.weightKg === null || Number(item.weightKg) < 0) {
      errors[`${prefix}.weightKg`] = 'Enter silver weight in kg';
    }
    if (item.touch === '' || item.touch === null || Number(item.touch) < 0) {
      errors[`${prefix}.touch`] = 'Touch / purity is required';
    }
  }

  if (metal === METAL_TYPES.STONE) {
    if (item.pcs === '' || item.pcs === null || Number(item.pcs) < 1) {
      errors[`${prefix}.pcs`] = 'Pieces are required';
    }
  }

  if (item.rate !== '' && item.rate !== null && Number(item.rate) < 0) {
    errors[`${prefix}.rate`] = 'Rate cannot be negative';
  }
  if (item.huidNumber && !/^[A-Z0-9]{6}$/i.test(item.huidNumber.trim())) {
    errors[`${prefix}.huidNumber`] = 'HUID should be 6 alphanumeric characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validatePurchaseForm(purchase) {
  const errors = {};

  if (!purchase.purchaseDate) {
    errors.purchaseDate = 'Purchase date is required';
  }
  if (!purchase.partyType) {
    errors.partyType = 'Select customer or supplier';
  }
  if (!purchase.partyId && !purchase.supplierId) {
    errors.partyId = purchase.partyType === 'customer'
      ? 'Customer is required'
      : 'Supplier is required';
  }
  if (!purchase.items?.length) {
    errors.items = 'Add at least one purchase item to the table';
  }

  (purchase.items || []).forEach((item, index) => {
    const result = validatePurchaseItem(item, `items.${index}`);
    Object.assign(errors, result.errors);
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
