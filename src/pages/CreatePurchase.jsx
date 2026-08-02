import { Link, useNavigate } from 'react-router-dom';
import PurchaseForm from '../components/purchase/PurchaseForm';
import { usePurchases } from '../context/PurchaseContext';
import { createEmptyPurchase, generatePurchaseNo } from '../constants/purchaseConstants';
import styles from './Pages.module.css';

export default function CreatePurchase() {
  const navigate = useNavigate();
  const { createPurchase, purchases, isLoading } = usePurchases();

  const handleSubmit = async (formData) => {
    await createPurchase({
      ...formData,
      purchaseNo: generatePurchaseNo(purchases),
    });
    navigate('/purchase');
  };

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/purchase">Purchase</Link>
        <span className={styles.separator}>/</span>
        <span className={styles.current}>Create Purchase</span>
      </nav>

      <div className={styles.header}>
        <div className={styles.titleBlock}>
          <h2>Create Purchase</h2>
          <p>Add a purchase bill with item weights, touch, wastage, and fine</p>
        </div>
      </div>

      <PurchaseForm
        initialData={createEmptyPurchase()}
        mode="create"
        onSubmit={handleSubmit}
        onCancel={() => navigate('/purchase')}
        isSubmitting={isLoading}
      />
    </div>
  );
}
