import { Link, useNavigate, useParams } from 'react-router-dom';
import { Pencil, ArrowLeft } from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { usePurchases } from '../context/PurchaseContext';
import {
  METAL_TYPE_LABELS,
  METAL_TYPES,
  PARTY_TYPES,
  PURCHASE_STATUS_LABELS,
  normalizePurchase,
} from '../constants/purchaseConstants';
import { formatCurrency, formatDate, formatGrams, capitalize } from '../utils/formatters';
import styles from './Pages.module.css';
import detailStyles from './PurchaseDetails.module.css';

function DetailItem({ label, value }) {
  return (
    <div className={styles.detailItem}>
      <span className={styles.detailLabel}>{label}</span>
      <span className={styles.detailValue}>{value || '—'}</span>
    </div>
  );
}

export default function PurchaseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getPurchaseById } = usePurchases();
  const rawPurchase = getPurchaseById(id);

  if (!rawPurchase) {
    return (
      <EmptyState
        title="Purchase not found"
        description="This purchase could not be found."
        action={<Button onClick={() => navigate('/purchase')}>Back to Purchase</Button>}
      />
    );
  }

  const purchase = normalizePurchase(rawPurchase);

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/purchase">Purchase</Link>
        <span className={styles.separator}>/</span>
        <span className={styles.current}>{purchase.purchaseNo}</span>
      </nav>

      <div className={styles.header}>
        <div className={styles.titleBlock}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            {purchase.purchaseNo}
            <Badge variant={purchase.status === 'completed' ? 'success' : 'warning'}>
              {PURCHASE_STATUS_LABELS[purchase.status] || capitalize(purchase.status)}
            </Badge>
          </h2>
          <p>
            {formatDate(purchase.purchaseDate)} ·{' '}
            {purchase.partyType === PARTY_TYPES.CUSTOMER ? 'Customer' : 'Supplier'}:{' '}
            {purchase.partyName || purchase.supplierName || '—'}
          </p>
        </div>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => navigate('/purchase')}>
            <ArrowLeft size={16} />
            Back
          </Button>
          <Button onClick={() => navigate(`/purchase/${id}/edit`)}>
            <Pencil size={16} />
            Edit
          </Button>
        </div>
      </div>

      <div className={styles.stack}>
        <Card title="Purchase Summary">
          <div className={styles.detailsGrid}>
            <DetailItem label="Purchase No" value={purchase.purchaseNo} />
            <DetailItem label="Date" value={formatDate(purchase.purchaseDate)} />
            <DetailItem
              label="Party Type"
              value={purchase.partyType === PARTY_TYPES.CUSTOMER ? 'Customer' : 'Supplier'}
            />
            <DetailItem
              label={purchase.partyType === PARTY_TYPES.CUSTOMER ? 'Customer' : 'Supplier'}
              value={purchase.partyName || purchase.supplierName}
            />
            <DetailItem
              label="Status"
              value={PURCHASE_STATUS_LABELS[purchase.status] || purchase.status}
            />
            <DetailItem label="Items" value={String(purchase.totals?.itemCount ?? 0)} />
            <DetailItem label="Total Gross / Wt" value={formatGrams(purchase.totals?.totalGross)} />
            <DetailItem label="Total Net" value={formatGrams(purchase.totals?.totalNet)} />
            <DetailItem
              label="Total Fine"
              value={(purchase.totals?.totalFine ?? 0).toFixed(3)}
            />
            <DetailItem
              label="Bill Amount"
              value={formatCurrency(purchase.totals?.totalAmount)}
            />
            <DetailItem label="Notes" value={purchase.notes || '—'} />
          </div>
        </Card>

        {purchase.items.map((item, index) => (
          <Card
            key={item.id}
            title={`Item ${index + 1}: ${item.itemName || item.tagNo || 'Untitled'}`}
            subtitle={`Tag ${item.tagNo || '—'}`}
          >
            {item.images?.length > 0 && (
              <div className={detailStyles.images}>
                {item.images.map((image) => (
                  <img key={image.id} src={image.url} alt={image.name || item.itemName} />
                ))}
              </div>
            )}
            <div className={styles.detailsGrid}>
              <DetailItem label="Tag No" value={item.tagNo} />
              <DetailItem label="Item Name" value={item.itemName} />
              <DetailItem
                label="Metal Type"
                value={METAL_TYPE_LABELS[item.metalType] || 'Gold'}
              />
              <DetailItem label="Stamp / Purity" value={item.stampPurity} />
              <DetailItem label="Pic / Nos" value={String(item.pcs ?? '—')} />
              {item.metalType === METAL_TYPES.SILVER ? (
                <DetailItem label="Weight (kg)" value={String(item.weightKg ?? '—')} />
              ) : (
                <>
                  <DetailItem label="Gross Weight" value={formatGrams(item.grossWeight)} />
                  {item.metalType !== METAL_TYPES.STONE && (
                    <>
                      <DetailItem label="Less Weight" value={formatGrams(item.lessWeight)} />
                      <DetailItem label="Net Weight" value={formatGrams(item.netWeight)} />
                    </>
                  )}
                </>
              )}
              {item.metalType !== METAL_TYPES.STONE && (
                <>
                  <DetailItem
                    label="Fine Purity"
                    value={
                      item.isFine9950
                        ? '99.50 (Tik)'
                        : String(item.finePurity || item.touch || '—')
                    }
                  />
                  <DetailItem
                    label="Wastage"
                    value={
                      item.wastageMode === 'gram'
                        ? `${item.wastageGram || 0} g`
                        : `${item.wastagePercent || 0} %`
                    }
                  />
                  <DetailItem
                    label="Fine"
                    value={`${(item.fine ?? 0).toFixed(3)} ${
                      item.metalType === METAL_TYPES.SILVER ? 'kg' : 'g'
                    }`}
                  />
                </>
              )}
              <DetailItem label="Rate" value={formatCurrency(item.rate)} />
              <DetailItem
                label="Labour Mode"
                value={
                  item.labourMode === 'per_gram'
                    ? 'Gross wt × ₹/g'
                    : item.labourMode === 'percent'
                      ? '% of amount'
                      : 'Per item'
                }
              />
              <DetailItem
                label="Labour Input"
                value={
                  item.labourMode === 'percent'
                    ? `${item.labourCharge || 0} %`
                    : item.labourMode === 'per_gram'
                      ? `₹ ${item.labourCharge || 0} /g`
                      : formatCurrency(item.labourCharge)
                }
              />
              <DetailItem
                label="Labour Amount"
                value={formatCurrency(item.labourAmount ?? item.labourCharge)}
              />
              <DetailItem label="Hallmark Charge" value={formatCurrency(item.hallmarkCharge)} />
              <DetailItem label="Total Amount" value={formatCurrency(item.totalAmount)} />
              <DetailItem label="HUID Number" value={item.huidNumber} />
              <DetailItem label="Item Location" value={item.itemLocation} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
