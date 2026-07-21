import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AccountForm from '../components/accounts/AccountForm';
import { useAccounts } from '../context/AccountsContext';
import { createEmptyAccount } from '../constants/accountConstants';
import styles from './Pages.module.css';

export default function CreateAccount() {
  const navigate = useNavigate();
  const { createAccount, isLoading } = useAccounts();
  const [formKey, setFormKey] = useState(0);

  const handleSubmit = async (formData, submitMode) => {
    await createAccount(formData);
    if (submitMode === 'saveAndNew') {
      setFormKey((prev) => prev + 1);
      return;
    }
    navigate('/accounts');
  };

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/accounts">Accounts</Link>
        <span className={styles.separator}>/</span>
        <span className={styles.current}>Create Account</span>
      </nav>

      <div className={styles.header}>
        <div className={styles.titleBlock}>
          <h2>Create Account</h2>
          <p>Add a new supplier, karagir, or customer with opening balances</p>
        </div>
      </div>

      <AccountForm
        key={formKey}
        initialData={createEmptyAccount()}
        mode="create"
        onSubmit={handleSubmit}
        onCancel={() => navigate('/accounts')}
        isSubmitting={isLoading}
      />
    </div>
  );
}
