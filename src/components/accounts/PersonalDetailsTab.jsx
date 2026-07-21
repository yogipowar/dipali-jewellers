import Input from '../ui/Input';
import Select from '../ui/Select';
import { GENDERS } from '../../constants/accountConstants';
import styles from './FormGrid.module.css';

export default function PersonalDetailsTab({ values, onChange, errors = {} }) {
  const handleChange = (field) => (event) => {
    onChange({
      ...values,
      [field]: event.target.value,
    });
  };

  return (
    <div className={styles.grid}>
      <Input
        label="First Name"
        name="firstName"
        value={values.firstName || ''}
        onChange={handleChange('firstName')}
        required
        error={errors['personalDetails.firstName']}
      />
      <Input
        label="Last Name"
        name="lastName"
        value={values.lastName || ''}
        onChange={handleChange('lastName')}
      />
      <Input
        label="Mobile Number"
        name="mobileNumber"
        value={values.mobileNumber || ''}
        onChange={handleChange('mobileNumber')}
        required
        placeholder="10-digit mobile"
        error={errors['personalDetails.mobileNumber']}
      />
      <Input
        label="Alternate Mobile Number"
        name="alternateMobile"
        value={values.alternateMobile || ''}
        onChange={handleChange('alternateMobile')}
        error={errors['personalDetails.alternateMobile']}
      />
      <Input
        label="Email Address"
        name="email"
        type="email"
        value={values.email || ''}
        onChange={handleChange('email')}
        error={errors['personalDetails.email']}
      />
      <Input
        label="Date of Birth"
        name="dateOfBirth"
        type="date"
        value={values.dateOfBirth || ''}
        onChange={handleChange('dateOfBirth')}
      />
      <Select
        label="Gender"
        name="gender"
        options={GENDERS}
        value={values.gender || ''}
        onChange={handleChange('gender')}
      />
      <Input
        label="Address"
        name="address"
        value={values.address || ''}
        onChange={handleChange('address')}
        multiline
        className={styles.full}
      />
      <Input
        label="City"
        name="city"
        value={values.city || ''}
        onChange={handleChange('city')}
      />
      <Input
        label="State"
        name="state"
        value={values.state || ''}
        onChange={handleChange('state')}
      />
      <Input
        label="Country"
        name="country"
        value={values.country || ''}
        onChange={handleChange('country')}
      />
      <Input
        label="Pincode"
        name="pincode"
        value={values.pincode || ''}
        onChange={handleChange('pincode')}
        error={errors['personalDetails.pincode']}
      />
    </div>
  );
}
