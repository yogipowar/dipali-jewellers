import { useEffect, useMemo, useState } from 'react';
import Card from '../ui/Card';
import Tabs from '../ui/Tabs';
import Button from '../ui/Button';
import AccountTypeSelector from './AccountTypeSelector';
import AccountDetailsTab from './AccountDetailsTab';
import PersonalDetailsTab from './PersonalDetailsTab';
import BankDetailsTab from './BankDetailsTab';
import TaxDetailsTab from './TaxDetailsTab';
import OpeningBalance from './OpeningBalance';
import {
  createEmptyAccount,
  getDefaultAccountDetails,
  getAccountDisplayName,
  normalizeAccount,
  ACCOUNT_TYPES,
} from '../../constants/accountConstants';
import { validateAccountForm } from '../../utils/validation';
import styles from './AccountForm.module.css';

const TABS = [
  { id: 'account', label: 'Account Details' },
  { id: 'personal', label: 'Personal Details' },
  { id: 'bank', label: 'Bank Details' },
  { id: 'tax', label: 'Tax Details' },
];

export default function AccountForm({
  initialData,
  mode = 'create',
  onSubmit,
  onCancel,
  isSubmitting = false,
}) {
  const [formData, setFormData] = useState(() =>
    normalizeAccount(initialData || createEmptyAccount())
  );
  const [activeTab, setActiveTab] = useState('account');
  const [errors, setErrors] = useState({});
  const [submitMode, setSubmitMode] = useState('save');

  useEffect(() => {
    if (initialData) {
      setFormData(normalizeAccount(initialData));
    }
  }, [initialData]);

  const accountDisplayName = useMemo(() => getAccountDisplayName(formData), [formData]);

  const handleAccountTypeChange = (nextType) => {
    setFormData((prev) => ({
      ...prev,
      accountType: nextType,
      accountDetails: {
        ...getDefaultAccountDetails(nextType),
        accountStatus: prev.accountDetails?.accountStatus || 'active',
      },
    }));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((key) => {
        if (key.startsWith('accountDetails.')) delete next[key];
      });
      return next;
    });
  };

  const updateSection = (section) => (sectionData) => {
    setFormData((prev) => ({
      ...prev,
      [section]: sectionData,
    }));
  };

  const handleSubmit = async (event, nextSubmitMode = 'save') => {
    event.preventDefault();
    setSubmitMode(nextSubmitMode);

    const validation = validateAccountForm(formData);
    setErrors(validation.errors);

    if (!validation.isValid) {
      const firstErrorKey = Object.keys(validation.errors)[0] || '';
      if (firstErrorKey.startsWith('personalDetails')) setActiveTab('personal');
      else if (firstErrorKey.startsWith('bankDetails')) setActiveTab('bank');
      else if (firstErrorKey.startsWith('taxDetails')) setActiveTab('tax');
      else setActiveTab('account');
      return;
    }

    await onSubmit(formData, nextSubmitMode);
  };

  return (
    <form className={styles.form} onSubmit={(e) => handleSubmit(e, 'save')} noValidate>
      <div className={styles.topRow}>
        <Card className={styles.topCard}>
          <div className={styles.typeSection}>
            <span className={styles.sectionLabel}>Account Type</span>
            <AccountTypeSelector
              value={formData.accountType || ACCOUNT_TYPES.SUPPLIER}
              onChange={handleAccountTypeChange}
              disabled={mode === 'edit'}
            />
          </div>
        </Card>

        <OpeningBalance
          value={formData.openingBalance}
          onChange={updateSection('openingBalance')}
          errors={errors}
        />
      </div>

      <Card>
        <Tabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab}>
          {activeTab === 'account' && (
            <AccountDetailsTab
              accountType={formData.accountType}
              values={formData.accountDetails}
              onChange={updateSection('accountDetails')}
              errors={errors}
            />
          )}
          {activeTab === 'personal' && (
            <PersonalDetailsTab
              values={formData.personalDetails}
              onChange={updateSection('personalDetails')}
              errors={errors}
            />
          )}
          {activeTab === 'bank' && (
            <BankDetailsTab
              values={formData.bankDetails}
              onChange={updateSection('bankDetails')}
              errors={errors}
              accountDisplayName={accountDisplayName}
            />
          )}
          {activeTab === 'tax' && (
            <TaxDetailsTab
              values={formData.taxDetails}
              onChange={updateSection('taxDetails')}
              errors={errors}
            />
          )}
        </Tabs>
      </Card>

      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        {mode === 'create' && (
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={(e) => handleSubmit(e, 'saveAndNew')}
          >
            {isSubmitting && submitMode === 'saveAndNew' ? 'Saving...' : 'Save & New'}
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && submitMode === 'save'
            ? 'Saving...'
            : mode === 'edit'
              ? 'Update Account'
              : 'Save Account'}
        </Button>
      </div>
    </form>
  );
}
