import { Link, useNavigate, useParams } from 'react-router-dom';
import PurchaseForm from '../components/purchase/PurchaseForm';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import { usePurchases } from '../context/PurchaseContext';
import styles from './Pages.module.css';

export default function EditPurchase() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getPurchaseById, updatePurchase, isLoading } = usePurchases();
  const purchase = getPurchaseById(id);

  if (!purchase) {
    return (
      <EmptyState
        title="Purchase not found"
        description="The purchase you are trying to edit does not exist or was removed."
        action={<Button onClick={() => navigate('/purchase')}>Back to Purchase</Button>}
      />
    );
  }

  const handleSubmit = async (formData) => {
    await updatePurchase(id, formData);
    navigate(`/purchase/${id}`);
  };

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/purchase">Purchase</Link>
        <span className={styles.separator}>/</span>
        <span className={styles.current}>Edit Purchase</span>
      </nav>

      <div className={styles.header}>
        <div className={styles.titleBlock}>
          <h2>Edit Purchase</h2>
          <p>Update purchase bill and item details</p>
        </div>
      </div>

      <PurchaseForm
        initialData={purchase}
        mode="edit"
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/purchase/${id}`)}
        isSubmitting={isLoading}
      />
    </div>
  );
}
