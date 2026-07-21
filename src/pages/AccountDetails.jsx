import { Link, useNavigate, useParams } from 'react-router-dom';
import { Pencil, ArrowLeft } from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { useAccounts } from '../context/AccountsContext';
import {
  ACCOUNT_TYPE_LABELS,
  getAccountDisplayName,
} from '../constants/accountConstants';
import { formatBalance, formatCurrency, formatDate, capitalize } from '../utils/formatters';
import styles from './Pages.module.css';

function DetailItem({ label, value }) {
  return (
    <div className={styles.detailItem}>
      <span className={styles.detailLabel}>{label}</span>
      <span className={styles.detailValue}>{value || '—'}</span>
    </div>
  );
}

export default function AccountDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getAccountById } = useAccounts();
  const account = getAccountById(id);

  if (!account) {
    return (
      <EmptyState
        title="Account not found"
        description="This account could not be found."
        action={<Button onClick={() => navigate('/accounts')}>Back to Accounts</Button>}
      />
    );
  }

  const { accountType, accountDetails, personalDetails, bankDetails, taxDetails, openingBalance } =
    account;

  const accountFields =
    accountType === 'supplier'
      ? [
          ['Supplier Name', accountDetails.supplierName],
          ['Supplier Code', accountDetails.supplierCode],
          ['Supplier Category', accountDetails.supplierCategory],
          ['Business Name', accountDetails.businessName],
          ['Supplier Type', accountDetails.supplierType],
          ['Contact Person', accountDetails.contactPerson],
        ]
      : accountType === 'karagir'
        ? [
            ['Karagir Name', accountDetails.karagirName],
            ['Karagir Code', accountDetails.karagirCode],
            ['Work Type', accountDetails.workType],
            ['Specialization', accountDetails.specialization],
            ['Karagir Category', accountDetails.karagirCategory],
            ['Labour Type', accountDetails.labourType],
          ]
        : [
            ['Customer Name', accountDetails.customerName],
            ['Customer Code', accountDetails.customerCode],
            ['Customer Type', accountDetails.customerType],
            ['Customer Category', accountDetails.customerCategory],
            ['Customer Source', accountDetails.customerSource],
          ];

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/accounts">Accounts</Link>
        <span className={styles.separator}>/</span>
        <span className={styles.current}>{getAccountDisplayName(account)}</span>
      </nav>

      <div className={styles.header}>
        <div className={styles.titleBlock}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            {getAccountDisplayName(account)}
            <Badge variant={accountType}>{ACCOUNT_TYPE_LABELS[accountType]}</Badge>
            <Badge variant={account.status === 'active' ? 'success' : 'danger'}>
              {capitalize(account.status)}
            </Badge>
          </h2>
          <p>Created {formatDate(account.createdAt)} · Updated {formatDate(account.updatedAt)}</p>
        </div>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => navigate('/accounts')}>
            <ArrowLeft size={16} />
            Back
          </Button>
          <Button onClick={() => navigate(`/accounts/${id}/edit`)}>
            <Pencil size={16} />
            Edit
          </Button>
        </div>
      </div>

      <div className={styles.stack}>
        <Card title="Opening Balance">
          <div className={styles.detailsGrid}>
            <DetailItem
              label="Gold"
              value={formatBalance(openingBalance.gold.value, openingBalance.gold.type)}
            />
            <DetailItem
              label="Silver"
              value={formatBalance(openingBalance.silver.value, openingBalance.silver.type)}
            />
            <DetailItem
              label="Amount"
              value={`${formatCurrency(openingBalance.amount.value)} ${openingBalance.amount.type.toUpperCase()}`}
            />
          </div>
        </Card>

        <Card title="Account Details">
          <div className={styles.detailsGrid}>
            {accountFields.map(([label, value]) => (
              <DetailItem key={label} label={label} value={value} />
            ))}
          </div>
        </Card>

        <Card title="Personal Details">
          <div className={styles.detailsGrid}>
            <DetailItem label="First Name" value={personalDetails.firstName} />
            <DetailItem label="Last Name" value={personalDetails.lastName} />
            <DetailItem label="Mobile Number" value={personalDetails.mobileNumber} />
            <DetailItem label="Alternate Mobile" value={personalDetails.alternateMobile} />
            <DetailItem label="Email" value={personalDetails.email} />
            <DetailItem label="Date of Birth" value={formatDate(personalDetails.dateOfBirth)} />
            <DetailItem label="Gender" value={personalDetails.gender} />
            <DetailItem label="Address" value={personalDetails.address} />
            <DetailItem label="City" value={personalDetails.city} />
            <DetailItem label="State" value={personalDetails.state} />
            <DetailItem label="Country" value={personalDetails.country} />
            <DetailItem label="Pincode" value={personalDetails.pincode} />
          </div>
        </Card>

        <Card title="Bank Details">
          <div className={styles.detailsGrid}>
            <DetailItem label="Bank Name" value={bankDetails.bankName} />
            <DetailItem label="Account Holder" value={bankDetails.accountHolderName} />
            <DetailItem label="Account Number" value={bankDetails.accountNumber} />
            <DetailItem label="IFSC Code" value={bankDetails.ifscCode} />
            <DetailItem label="Branch Name" value={bankDetails.branchName} />
            <DetailItem label="Account Type" value={bankDetails.accountType} />
          </div>
        </Card>

        <Card title="Tax Details">
          <div className={styles.detailsGrid}>
            <DetailItem label="PAN Number" value={taxDetails.panNumber} />
            <DetailItem label="GST Number" value={taxDetails.gstNumber} />
            <DetailItem label="GST Registration Type" value={taxDetails.gstRegistrationType} />
            <DetailItem label="Tax Category" value={taxDetails.taxCategory} />
          </div>
        </Card>
      </div>
    </div>
  );
}
