import Input from '../ui/Input';
import Select from '../ui/Select';
import { BANK_ACCOUNT_TYPES } from '../../constants/accountConstants';
import styles from './FormGrid.module.css';
import checkboxStyles from './BankDetailsTab.module.css';

export default function BankDetailsTab({
  values,
  onChange,
  errors = {},
  accountDisplayName = '',
}) {
  const handleChange = (field) => (event) => {
    const nextValue = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    const next = {
      ...values,
      [field]: nextValue,
    };

    if (field === 'sameAsAccountName' && nextValue) {
      next.accountHolderName = accountDisplayName;
    }

    onChange(next);
  };

  return (
    <div className={styles.grid}>
      <Input
        label="Bank Name"
        name="bankName"
        value={values.bankName || ''}
        onChange={handleChange('bankName')}
      />
      <Input
        label="Account Holder Name"
        name="accountHolderName"
        value={values.accountHolderName || ''}
        onChange={handleChange('accountHolderName')}
      />
      <label className={`${checkboxStyles.checkbox} ${styles.full}`}>
        <input
          type="checkbox"
          checked={Boolean(values.sameAsAccountName)}
          onChange={handleChange('sameAsAccountName')}
        />
        <span>Same as Account Name</span>
      </label>
      <Input
        label="Account Number"
        name="accountNumber"
        value={values.accountNumber || ''}
        onChange={handleChange('accountNumber')}
      />
      <Input
        label="IFSC Code"
        name="ifscCode"
        value={values.ifscCode || ''}
        onChange={handleChange('ifscCode')}
        placeholder="e.g. HDFC0001234"
        error={errors['bankDetails.ifscCode']}
      />
      <Input
        label="Branch Name"
        name="branchName"
        value={values.branchName || ''}
        onChange={handleChange('branchName')}
      />
      <Select
        label="Account Type"
        name="accountType"
        options={BANK_ACCOUNT_TYPES}
        value={values.accountType || ''}
        onChange={handleChange('accountType')}
      />
    </div>
  );
}
