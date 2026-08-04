import { createContext, useContext, useMemo, useState, useCallback } from 'react';
import { mockPurchases } from '../data/mockPurchases';
import { generatePurchaseNo } from '../constants/purchaseConstants';
import { withPurchaseTotals } from '../utils/purchaseCalculations';

const PurchaseContext = createContext(null);

export function PurchaseProvider({ children }) {
  const [purchases, setPurchases] = useState(mockPurchases);
  const [isLoading, setIsLoading] = useState(false);

  const simulateDelay = () => new Promise((resolve) => setTimeout(resolve, 400));

  const getPurchaseById = useCallback(
    (id) => purchases.find((purchase) => String(purchase.id) === String(id)) || null,
    [purchases]
  );

  const createPurchase = useCallback(async (purchaseData) => {
    setIsLoading(true);
    await simulateDelay();

    const prepared = withPurchaseTotals({
      ...purchaseData,
      id: Date.now(),
      purchaseNo: purchaseData.purchaseNo || generatePurchaseNo(purchases),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    setPurchases((prev) => [prepared, ...prev]);
    setIsLoading(false);
    return prepared;
  }, [purchases]);

  const updatePurchase = useCallback(async (id, purchaseData) => {
    setIsLoading(true);
    await simulateDelay();

    let updated = null;
    setPurchases((prev) =>
      prev.map((purchase) => {
        if (String(purchase.id) !== String(id)) return purchase;
        updated = withPurchaseTotals({
          ...purchase,
          ...purchaseData,
          id: purchase.id,
          purchaseNo: purchase.purchaseNo,
          createdAt: purchase.createdAt,
          updatedAt: new Date().toISOString(),
        });
        return updated;
      })
    );

    setIsLoading(false);
    return updated;
  }, []);

  const deletePurchase = useCallback(async (id) => {
    setIsLoading(true);
    await simulateDelay();
    setPurchases((prev) => prev.filter((purchase) => String(purchase.id) !== String(id)));
    setIsLoading(false);
    return true;
  }, []);

  const searchPurchases = useCallback(
    ({ search = '', status = 'all' } = {}) => {
      const query = search.trim().toLowerCase();

      return purchases.filter((purchase) => {
        const statusMatch = status === 'all' || purchase.status === status;
        if (!statusMatch) return false;
        if (!query) return true;

        const itemMatch = (purchase.items || []).some(
          (item) =>
            item.tagNo?.toLowerCase().includes(query) ||
            item.itemName?.toLowerCase().includes(query) ||
            item.huidNumber?.toLowerCase().includes(query)
        );

        return (
          purchase.purchaseNo?.toLowerCase().includes(query) ||
          purchase.supplierName?.toLowerCase().includes(query) ||
          purchase.partyName?.toLowerCase().includes(query) ||
          itemMatch
        );
      });
    },
    [purchases]
  );

  const value = useMemo(
    () => ({
      purchases,
      isLoading,
      getPurchaseById,
      createPurchase,
      updatePurchase,
      deletePurchase,
      searchPurchases,
    }),
    [
      purchases,
      isLoading,
      getPurchaseById,
      createPurchase,
      updatePurchase,
      deletePurchase,
      searchPurchases,
    ]
  );

  return <PurchaseContext.Provider value={value}>{children}</PurchaseContext.Provider>;
}

export function usePurchases() {
  const context = useContext(PurchaseContext);
  if (!context) {
    throw new Error('usePurchases must be used within PurchaseProvider');
  }
  return context;
}
