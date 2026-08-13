import { useRef } from 'react';
import { ImagePlus, X } from 'lucide-react';
import Input from '../ui/Input';
import Select from '../ui/Select';
import {
  ACCOUNT_TYPES,
  SUPPLIER_CATEGORIES,
  SUPPLIER_TYPES,
  WORK_TYPES,
  KARAGIR_CATEGORIES,
  LABOUR_TYPES,
  CUSTOMER_TYPES,
  CUSTOMER_CATEGORIES,
  CUSTOMER_SOURCES,
  ACCOUNT_STATUS,
} from '../../constants/accountConstants';
import styles from './FormGrid.module.css';
import photoStyles from './AccountDetailsTab.module.css';

const statusOptions = [
  { value: ACCOUNT_STATUS.ACTIVE, label: 'Active' },
  { value: ACCOUNT_STATUS.INACTIVE, label: 'Inactive' },
];

function AadhaarAndReferenceFields({ values, onChange, errors, showCustomerFields = false }) {
  const fileInputRef = useRef(null);

  const handleChange = (field) => (event) => {
    onChange({
      ...values,
      [field]: event.target.value,
    });
  };

  const handlePhoto = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      onChange({
        ...values,
        aadhaarPhoto: {
          id: `${Date.now()}-${file.name}`,
          name: file.name,
          url: reader.result,
        },
      });
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const removePhoto = () => {
    onChange({
      ...values,
      aadhaarPhoto: null,
    });
  };

  return (
    <>
      <Input
        label="Aadhaar Card Number"
        name="aadhaarNumber"
        value={values.aadhaarNumber || ''}
        onChange={handleChange('aadhaarNumber')}
        placeholder="12-digit Aadhaar"
        error={errors['accountDetails.aadhaarNumber']}
      />
      {showCustomerFields ? (
        <Select
          label="Customer Source"
          name="customerSource"
          options={CUSTOMER_SOURCES}
          value={values.customerSource || values.referenceSource || ''}
          onChange={(e) =>
            onChange({
              ...values,
              customerSource: e.target.value,
              referenceSource: e.target.value,
            })
          }
        />
      ) : (
        <Select
          label="Reference / Source"
          name="referenceSource"
          options={CUSTOMER_SOURCES}
          value={values.referenceSource || ''}
          onChange={handleChange('referenceSource')}
        />
      )}
      {showCustomerFields && (
        <Input
          label="Customer Reference"
          name="customerReference"
          value={values.customerReference || ''}
          onChange={handleChange('customerReference')}
          placeholder="Referrer name or source note"
          className={styles.full}
        />
      )}
      <div className={`${photoStyles.photoField} ${styles.full}`}>
        <span className={photoStyles.photoLabel}>Aadhaar Card Photo</span>
        <div className={photoStyles.photoRow}>
          {values.aadhaarPhoto?.url ? (
            <div className={photoStyles.imageThumb}>
              <img src={values.aadhaarPhoto.url} alt={values.aadhaarPhoto.name || 'Aadhaar'} />
              <button
                type="button"
                className={photoStyles.removeImage}
                onClick={removePhoto}
                aria-label="Remove Aadhaar photo"
              >
                <X size={12} />
              </button>
            </div>
          ) : null}
          <button
            type="button"
            className={photoStyles.uploadBtn}
            onClick={() => fileInputRef.current?.click()}
          >
            <ImagePlus size={18} />
            {values.aadhaarPhoto?.url ? 'Replace' : 'Upload'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className={photoStyles.hiddenInput}
            onChange={handlePhoto}
          />
        </div>
      </div>
    </>
  );
}

export default function AccountDetailsTab({ accountType, values, onChange, errors = {} }) {
  const handleChange = (field) => (event) => {
    onChange({
      ...values,
      [field]: event.target.value,
    });
  };

  if (accountType === ACCOUNT_TYPES.SUPPLIER) {
    return (
      <div className={styles.grid}>
        <Input
          label="Supplier Name"
          name="supplierName"
          value={values.supplierName || ''}
          onChange={handleChange('supplierName')}
          required
          error={errors['accountDetails.supplierName']}
        />
        <Input
          label="Supplier Code"
          name="supplierCode"
          value={values.supplierCode || ''}
          onChange={handleChange('supplierCode')}
          required
          error={errors['accountDetails.supplierCode']}
        />
        <Select
          label="Supplier Category"
          name="supplierCategory"
          options={SUPPLIER_CATEGORIES}
          value={values.supplierCategory || ''}
          onChange={handleChange('supplierCategory')}
        />
        <Input
          label="Business Name"
          name="businessName"
          value={values.businessName || ''}
          onChange={handleChange('businessName')}
        />
        <Select
          label="Supplier Type"
          name="supplierType"
          options={SUPPLIER_TYPES}
          value={values.supplierType || ''}
          onChange={handleChange('supplierType')}
        />
        <Input
          label="Contact Person"
          name="contactPerson"
          value={values.contactPerson || ''}
          onChange={handleChange('contactPerson')}
        />
        <Select
          label="Account Status"
          name="accountStatus"
          options={statusOptions}
          value={values.accountStatus || ACCOUNT_STATUS.ACTIVE}
          onChange={handleChange('accountStatus')}
          required
        />
        <AadhaarAndReferenceFields values={values} onChange={onChange} errors={errors} />
      </div>
    );
  }

  if (accountType === ACCOUNT_TYPES.KARAGIR) {
    return (
      <div className={styles.grid}>
        <Input
          label="Karagir Name"
          name="karagirName"
          value={values.karagirName || ''}
          onChange={handleChange('karagirName')}
          required
          error={errors['accountDetails.karagirName']}
        />
        <Input
          label="Karagir Code"
          name="karagirCode"
          value={values.karagirCode || ''}
          onChange={handleChange('karagirCode')}
          required
          error={errors['accountDetails.karagirCode']}
        />
        <Select
          label="Work Type"
          name="workType"
          options={WORK_TYPES}
          value={values.workType || ''}
          onChange={handleChange('workType')}
          required
          error={errors['accountDetails.workType']}
        />
        <Input
          label="Specialization"
          name="specialization"
          value={values.specialization || ''}
          onChange={handleChange('specialization')}
        />
        <Select
          label="Karagir Category"
          name="karagirCategory"
          options={KARAGIR_CATEGORIES}
          value={values.karagirCategory || ''}
          onChange={handleChange('karagirCategory')}
        />
        <Select
          label="Labour Type"
          name="labourType"
          options={LABOUR_TYPES}
          value={values.labourType || ''}
          onChange={handleChange('labourType')}
        />
        <Select
          label="Account Status"
          name="accountStatus"
          options={statusOptions}
          value={values.accountStatus || ACCOUNT_STATUS.ACTIVE}
          onChange={handleChange('accountStatus')}
          required
        />
        <AadhaarAndReferenceFields values={values} onChange={onChange} errors={errors} />
      </div>
    );
  }

  return (
    <div className={styles.grid}>
      <Input
        label="Customer Name"
        name="customerName"
        value={values.customerName || ''}
        onChange={handleChange('customerName')}
        required
        error={errors['accountDetails.customerName']}
      />
      <Input
        label="Customer Code"
        name="customerCode"
        value={values.customerCode || ''}
        onChange={handleChange('customerCode')}
        required
        error={errors['accountDetails.customerCode']}
      />
      <Select
        label="Customer Type"
        name="customerType"
        options={CUSTOMER_TYPES}
        value={values.customerType || ''}
        onChange={handleChange('customerType')}
      />
      <Select
        label="Customer Category"
        name="customerCategory"
        options={CUSTOMER_CATEGORIES}
        value={values.customerCategory || ''}
        onChange={handleChange('customerCategory')}
      />
      <Select
        label="Account Status"
        name="accountStatus"
        options={statusOptions}
        value={values.accountStatus || ACCOUNT_STATUS.ACTIVE}
        onChange={handleChange('accountStatus')}
        required
      />
      <AadhaarAndReferenceFields
        values={values}
        onChange={onChange}
        errors={errors}
        showCustomerFields
      />
    </div>
  );
}
