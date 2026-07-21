import { Link, useNavigate, useParams } from 'react-router-dom';
import AccountForm from '../components/accounts/AccountForm';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import { useAccounts } from '../context/AccountsContext';
import styles from './Pages.module.css';

export default function EditAccount() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getAccountById, updateAccount, isLoading } = useAccounts();
  const account = getAccountById(id);

  if (!account) {
    return (
      <EmptyState
        title="Account not found"
        description="The account you are trying to edit does not exist or was removed."
        action={
          <Button onClick={() => navigate('/accounts')}>Back to Accounts</Button>
        }
      />
    );
  }

  const handleSubmit = async (formData) => {
    await updateAccount(id, formData);
    navigate(`/accounts/${id}`);
  };

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/accounts">Accounts</Link>
        <span className={styles.separator}>/</span>
        <span className={styles.current}>Edit Account</span>
      </nav>

      <div className={styles.header}>
        <div className={styles.titleBlock}>
          <h2>Edit Account</h2>
          <p>Update account details and opening balances</p>
        </div>
      </div>

      <AccountForm
        initialData={account}
        mode="edit"
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/accounts/${id}`)}
        isSubmitting={isLoading}
      />
    </div>
  );
}
