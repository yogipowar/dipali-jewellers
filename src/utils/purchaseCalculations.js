import { FINE_9950, WASTAGE_MODES } from '../constants/purchaseConstants';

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

export function calculateTouchWastageTotal(item) {
  return toNumber(item.touch) + resolveWastagePercent(item);
}

export function calculateFine(item) {
  if (item.isFine9950) return FINE_9950;

  const net = calculateNetWeight(item.grossWeight, item.lessWeight);
  const touchWastageTotal = calculateTouchWastageTotal(item);
  return (net * touchWastageTotal) / 100;
}

export function calculateItemTotalAmount(item, fine = calculateFine(item)) {
  return fine * toNumber(item.rate) + toNumber(item.labourCharge) + toNumber(item.hallmarkCharge);
}

export function recalculatePurchaseItem(item) {
  const netWeight = calculateNetWeight(item.grossWeight, item.lessWeight);
  const wastagePercentResolved = resolveWastagePercent(item);
  const touchWastageTotal = toNumber(item.touch) + wastagePercentResolved;
  const fine = item.isFine9950 ? FINE_9950 : (netWeight * touchWastageTotal) / 100;
  const totalAmount = calculateItemTotalAmount(item, fine);

  return {
    ...item,
    netWeight: round(netWeight, 3),
    touchWastageTotal: round(touchWastageTotal, 3),
    fine: round(fine, 3),
    totalAmount: round(totalAmount, 2),
  };
}

export function calculatePurchaseTotals(items = []) {
  return items.reduce(
    (acc, rawItem) => {
      const item = recalculatePurchaseItem(rawItem);
      acc.itemCount += 1;
      acc.totalGross += toNumber(item.grossWeight);
      acc.totalNet += toNumber(item.netWeight);
      acc.totalFine += toNumber(item.fine);
      acc.totalAmount += toNumber(item.totalAmount);
      return acc;
    },
    {
      itemCount: 0,
      totalGross: 0,
      totalNet: 0,
      totalFine: 0,
      totalAmount: 0,
    }
  );
}

export function withPurchaseTotals(purchase) {
  const items = (purchase.items || []).map(recalculatePurchaseItem);
  const totals = calculatePurchaseTotals(items);
  return {
    ...purchase,
    items,
    totals: {
      itemCount: totals.itemCount,
      totalGross: round(totals.totalGross, 3),
      totalNet: round(totals.totalNet, 3),
      totalFine: round(totals.totalFine, 3),
      totalAmount: round(totals.totalAmount, 2),
    },
  };
}

function round(value, decimals = 2) {
  const factor = 10 ** decimals;
  return Math.round((toNumber(value) + Number.EPSILON) * factor) / factor;
}

export function validatePurchaseForm(purchase) {
  const errors = {};

  if (!purchase.purchaseDate) {
    errors.purchaseDate = 'Purchase date is required';
  }
  if (!purchase.supplierId) {
    errors.supplierId = 'Supplier is required';
  }
  if (!purchase.items?.length) {
    errors.items = 'Add at least one purchase item';
  }

  (purchase.items || []).forEach((item, index) => {
    const prefix = `items.${index}`;

    if (!item.tagNo?.toString().trim()) {
      errors[`${prefix}.tagNo`] = 'Tag No is required';
    }
    if (!item.itemName?.toString().trim()) {
      errors[`${prefix}.itemName`] = 'Item name is required';
    }
    if (!item.stampPurity?.toString().trim()) {
      errors[`${prefix}.stampPurity`] = 'Stamp/Purity is required';
    }
    if (item.grossWeight === '' || item.grossWeight === null || Number(item.grossWeight) < 0) {
      errors[`${prefix}.grossWeight`] = 'Enter a valid gross weight';
    }
    if (Number(item.lessWeight) > Number(item.grossWeight || 0)) {
      errors[`${prefix}.lessWeight`] = 'Less weight cannot exceed gross weight';
    }
    if (item.touch === '' || item.touch === null || Number(item.touch) < 0) {
      errors[`${prefix}.touch`] = 'Touch is required';
    }
    if (item.rate === '' || item.rate === null || Number(item.rate) < 0) {
      errors[`${prefix}.rate`] = 'Rate is required';
    }
    if (item.huidNumber && !/^[A-Z0-9]{6}$/i.test(item.huidNumber.trim())) {
      errors[`${prefix}.huidNumber`] = 'HUID should be 6 alphanumeric characters';
    }
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
