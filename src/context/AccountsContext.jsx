import { createContext, useContext, useMemo, useState, useCallback } from 'react';
import { mockAccounts } from '../data/mockAccounts';
import { getAccountDisplayName, normalizeAccount } from '../constants/accountConstants';

const AccountsContext = createContext(null);

export function AccountsProvider({ children }) {
  const [accounts, setAccounts] = useState(() => mockAccounts.map(normalizeAccount));
  const [isLoading, setIsLoading] = useState(false);

  const simulateDelay = () => new Promise((resolve) => setTimeout(resolve, 400));

  const getAccountById = useCallback(
    (id) => accounts.find((account) => String(account.id) === String(id)) || null,
    [accounts]
  );

  const createAccount = useCallback(async (accountData) => {
    setIsLoading(true);
    await simulateDelay();

    const newAccount = normalizeAccount({
      ...accountData,
      id: Date.now(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: accountData.accountDetails?.accountStatus || accountData.status || 'active',
    });

    setAccounts((prev) => [newAccount, ...prev]);
    setIsLoading(false);
    return newAccount;
  }, []);

  const updateAccount = useCallback(async (id, accountData) => {
    setIsLoading(true);
    await simulateDelay();

    let updated = null;
    setAccounts((prev) =>
      prev.map((account) => {
        if (String(account.id) !== String(id)) return account;
        updated = normalizeAccount({
          ...account,
          ...accountData,
          id: account.id,
          updatedAt: new Date().toISOString(),
          status: accountData.accountDetails?.accountStatus || accountData.status || account.status,
        });
        return updated;
      })
    );

    setIsLoading(false);
    return updated;
  }, []);

  const deleteAccount = useCallback(async (id) => {
    setIsLoading(true);
    await simulateDelay();
    setAccounts((prev) => prev.filter((account) => String(account.id) !== String(id)));
    setIsLoading(false);
    return true;
  }, []);

  const searchAccounts = useCallback(
    ({ search = '', accountType = 'all' } = {}) => {
      const query = search.trim().toLowerCase();

      return accounts.filter((account) => {
        const typeMatch = accountType === 'all' || account.accountType === accountType;
        if (!typeMatch) return false;
        if (!query) return true;

        const name = getAccountDisplayName(account).toLowerCase();
        const mobile = account.personalDetails?.mobileNumber || '';
        const city = account.personalDetails?.city?.toLowerCase() || '';
        const code =
          account.accountDetails?.supplierCode ||
          account.accountDetails?.karagirCode ||
          account.accountDetails?.customerCode ||
          '';

        return (
          name.includes(query) ||
          mobile.includes(query) ||
          city.includes(query) ||
          code.toLowerCase().includes(query)
        );
      });
    },
    [accounts]
  );

  const value = useMemo(
    () => ({
      accounts,
      isLoading,
      getAccountById,
      createAccount,
      updateAccount,
      deleteAccount,
      searchAccounts,
    }),
    [accounts, isLoading, getAccountById, createAccount, updateAccount, deleteAccount, searchAccounts]
  );

  return <AccountsContext.Provider value={value}>{children}</AccountsContext.Provider>;
}

export function useAccounts() {
  const context = useContext(AccountsContext);
  if (!context) {
    throw new Error('useAccounts must be used within AccountsProvider');
  }
  return context;
}
