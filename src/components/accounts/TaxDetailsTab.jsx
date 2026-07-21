import Input from '../ui/Input';
import Select from '../ui/Select';
import { GST_REGISTRATION_TYPES, TAX_CATEGORIES } from '../../constants/accountConstants';
import styles from './FormGrid.module.css';

export default function TaxDetailsTab({ values, onChange, errors = {} }) {
  const handleChange = (field) => (event) => {
    let nextValue = event.target.value;
    if (field === 'panNumber' || field === 'gstNumber') {
      nextValue = nextValue.toUpperCase();
    }
    onChange({
      ...values,
      [field]: nextValue,
    });
  };

  return (
    <div className={styles.grid}>
      <Input
        label="PAN Number"
        name="panNumber"
        value={values.panNumber || ''}
        onChange={handleChange('panNumber')}
        placeholder="ABCDE1234F"
        error={errors['taxDetails.panNumber']}
      />
      <Input
        label="GST Number"
        name="gstNumber"
        value={values.gstNumber || ''}
        onChange={handleChange('gstNumber')}
        placeholder="22AAAAA0000A1Z5"
        error={errors['taxDetails.gstNumber']}
      />
      <Select
        label="GST Registration Type"
        name="gstRegistrationType"
        options={GST_REGISTRATION_TYPES}
        value={values.gstRegistrationType || ''}
        onChange={handleChange('gstRegistrationType')}
      />
      <Select
        label="Tax Category"
        name="taxCategory"
        options={TAX_CATEGORIES}
        value={values.taxCategory || ''}
        onChange={handleChange('taxCategory')}
      />
    </div>
  );
}
