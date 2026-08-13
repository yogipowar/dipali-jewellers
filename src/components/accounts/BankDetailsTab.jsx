import { Plus, Trash2 } from 'lucide-react';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import {
  BANK_ACCOUNT_TYPES,
  createEmptyBankAccount,
} from '../../constants/accountConstants';
import styles from './FormGrid.module.css';
import checkboxStyles from './BankDetailsTab.module.css';

export default function BankDetailsTab({
  values,
  onChange,
  errors = {},
  accountDisplayName = '',
}) {
  const accounts = Array.isArray(values?.accounts) ? values.accounts : [createEmptyBankAccount()];

  const updateAccounts = (nextAccounts) => {
    onChange({ accounts: nextAccounts });
  };

  const handleChange = (index, field) => (event) => {
    const nextValue = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    const nextAccounts = accounts.map((row, i) => {
      if (i !== index) return row;
      const next = { ...row, [field]: nextValue };
      if (field === 'sameAsAccountName' && nextValue) {
        next.accountHolderName = accountDisplayName;
      }
      return next;
    });
    updateAccounts(nextAccounts);
  };

  const addAccount = () => {
    updateAccounts([...accounts, createEmptyBankAccount()]);
  };

  const removeAccount = (index) => {
    if (accounts.length <= 1) {
      updateAccounts([createEmptyBankAccount()]);
      return;
    }
    updateAccounts(accounts.filter((_, i) => i !== index));
  };

  return (
    <div className={checkboxStyles.multiBank}>
      {accounts.map((account, index) => (
        <div key={account.id || index} className={checkboxStyles.bankCard}>
          <div className={checkboxStyles.bankCardHeader}>
            <h4>Bank Account {index + 1}</h4>
            <Button
              type="button"
              variant="secondary"
              onClick={() => removeAccount(index)}
              aria-label={`Remove bank account ${index + 1}`}
            >
              <Trash2 size={14} />
              Remove
            </Button>
          </div>

          <div className={styles.grid}>
            <Input
              label="Bank Name"
              name={`bankName-${index}`}
              value={account.bankName || ''}
              onChange={handleChange(index, 'bankName')}
            />
            <Input
              label="Account Holder Name"
              name={`accountHolderName-${index}`}
              value={account.accountHolderName || ''}
              onChange={handleChange(index, 'accountHolderName')}
            />
            <label className={`${checkboxStyles.checkbox} ${styles.full}`}>
              <input
                type="checkbox"
                checked={Boolean(account.sameAsAccountName)}
                onChange={handleChange(index, 'sameAsAccountName')}
              />
              <span>Same as Account Name</span>
            </label>
            <Input
              label="Account Number"
              name={`accountNumber-${index}`}
              value={account.accountNumber || ''}
              onChange={handleChange(index, 'accountNumber')}
            />
            <Input
              label="IFSC Code"
              name={`ifscCode-${index}`}
              value={account.ifscCode || ''}
              onChange={handleChange(index, 'ifscCode')}
              placeholder="e.g. HDFC0001234"
              error={errors[`bankDetails.accounts.${index}.ifscCode`]}
            />
            <Input
              label="Branch Name"
              name={`branchName-${index}`}
              value={account.branchName || ''}
              onChange={handleChange(index, 'branchName')}
            />
            <Select
              label="Account Type"
              name={`accountType-${index}`}
              options={BANK_ACCOUNT_TYPES}
              value={account.accountType || ''}
              onChange={handleChange(index, 'accountType')}
            />
          </div>
        </div>
      ))}

      <Button type="button" variant="outline" onClick={addAccount}>
        <Plus size={16} />
        Add Bank Account
      </Button>
    </div>
  );
}
