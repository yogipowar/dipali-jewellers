import {
  FINE_9950,
  METAL_TYPES,
  WASTAGE_MODES,
} from '../constants/purchaseConstants';

function toNumber(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

export function calculateNetWeight(grossWeight, lessWeight) {
  return Math.max(toNumber(grossWeight) - toNumber(lessWeight), 0);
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
 * Effective purity used for fine:
 * - Tik on → 99.50 (+ wastage %)
 * - Tik off → touch (+ wastage %)
 */
export function calculateFinePurity(item) {
  const wastage = resolveWastagePercent(item);
  if (item.isFine9950) {
    return FINE_9950 + wastage;
  }
  return toNumber(item.touch) + wastage;
}

export function calculateTouchWastageTotal(item) {
  return calculateFinePurity(item);
}

/** Gold fine in grams: Net × FinePurity / 100 */
export function calculateGoldFine(item) {
  const net = calculateNetWeight(item.grossWeight, item.lessWeight);
  const purity = calculateFinePurity(item);
  return (net * purity) / 100;
}

/**
 * Silver fine in kg: WeightKg × FinePurity / 100
 * FinePurity uses Tik 99.50 or touch (+ wastage % of kg weight when wastage in %).
 */
export function calculateSilverFine(item) {
  const weightKg = toNumber(item.weightKg);
  let purity;
  if (item.isFine9950) {
    purity = FINE_9950 + toNumber(item.wastagePercent);
  } else {
    purity = toNumber(item.touch) + toNumber(item.wastagePercent);
  }
  return (weightKg * purity) / 100;
}

export function calculateFine(item) {
  const metal = item.metalType || METAL_TYPES.GOLD;
  if (metal === METAL_TYPES.SILVER) return calculateSilverFine(item);
  if (metal === METAL_TYPES.STONE) return 0;
  return calculateGoldFine(item);
}

export function calculateItemTotalAmount(item, fine = calculateFine(item)) {
  const metal = item.metalType || METAL_TYPES.GOLD;
  const labour = toNumber(item.labourCharge);
  const hallmark = toNumber(item.hallmarkCharge);
  const rate = toNumber(item.rate);

  if (metal === METAL_TYPES.SILVER) {
    // Rate is per kg on defined silver weight
    return toNumber(item.weightKg) * rate + labour + hallmark;
  }

  if (metal === METAL_TYPES.STONE) {
    // Rate × pieces (or carat stored in grossWeight if provided)
    const qty = toNumber(item.pcs) || toNumber(item.grossWeight) || 0;
    return qty * rate + labour + hallmark;
  }

  // Gold: Fine × Rate + charges
  return fine * rate + labour + hallmark;
}

export function recalculatePurchaseItem(item) {
  const metal = item.metalType || METAL_TYPES.GOLD;
  const netWeight = calculateNetWeight(item.grossWeight, item.lessWeight);
  const wastagePercentResolved = resolveWastagePercent(item);

  let finePurity = 0;
  let touchWastageTotal = 0;
  let fine = 0;

  if (metal === METAL_TYPES.GOLD) {
    finePurity = calculateFinePurity(item);
    touchWastageTotal = finePurity;
    fine = calculateGoldFine(item);
  } else if (metal === METAL_TYPES.SILVER) {
    finePurity = item.isFine9950
      ? FINE_9950 + toNumber(item.wastagePercent)
      : toNumber(item.touch) + toNumber(item.wastagePercent);
    touchWastageTotal = finePurity;
    fine = calculateSilverFine(item);
  } else {
    finePurity = 0;
    touchWastageTotal = 0;
    fine = 0;
  }

  const totalAmount = calculateItemTotalAmount({ ...item, metalType: metal }, fine);

  return {
    ...item,
    metalType: metal,
    netWeight: round(netWeight, 3),
    finePurity: round(finePurity, 3),
    touchWastageTotal: round(touchWastageTotal, 3),
    wastagePercentResolved: round(wastagePercentResolved, 3),
    fine: round(fine, 3),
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

  return {
    goldBhav: toNumber(actions.goldBhav),
    silverBhav: toNumber(actions.silverBhav),
    cashBalance: round(billAmount + ornamentTotal - receiptTotal + paymentTotal + adjustTotal, 2),
    metalFineBalance: round(itemFine + metalReceiptFine - metalPaidFine, 3),
    receiptTotal: round(receiptTotal, 2),
    paymentTotal: round(paymentTotal, 2),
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
  };
  return next;
}

function round(value, decimals = 2) {
  const factor = 10 ** decimals;
  return Math.round((toNumber(value) + Number.EPSILON) * factor) / factor;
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
    if (!item.isFine9950 && (item.touch === '' || item.touch === null || Number(item.touch) < 0)) {
      errors[`${prefix}.touch`] = 'Touch is required';
    }
  }

  if (metal === METAL_TYPES.SILVER) {
    if (item.weightKg === '' || item.weightKg === null || Number(item.weightKg) < 0) {
      errors[`${prefix}.weightKg`] = 'Enter silver weight in kg';
    }
    if (!item.isFine9950 && (item.touch === '' || item.touch === null || Number(item.touch) < 0)) {
      errors[`${prefix}.touch`] = 'Touch / purity is required';
    }
  }

  if (metal === METAL_TYPES.STONE) {
    if (item.pcs === '' || item.pcs === null || Number(item.pcs) < 1) {
      errors[`${prefix}.pcs`] = 'Pieces are required';
    }
  }

  if (item.rate === '' || item.rate === null || Number(item.rate) < 0) {
    errors[`${prefix}.rate`] = 'Rate is required';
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
