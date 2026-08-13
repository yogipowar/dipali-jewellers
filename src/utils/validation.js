const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[6-9]\d{9}$/;
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
const GST_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const PINCODE_REGEX = /^[1-9][0-9]{5}$/;
const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const AADHAAR_REGEX = /^\d{12}$/;

export function isValidEmail(value) {
  if (!value) return true;
  return EMAIL_REGEX.test(value.trim());
}

export function isValidMobile(value) {
  if (!value) return true;
  return MOBILE_REGEX.test(value.trim());
}

export function isValidPAN(value) {
  if (!value) return true;
  return PAN_REGEX.test(value.trim().toUpperCase());
}

export function isValidGST(value) {
  if (!value) return true;
  return GST_REGEX.test(value.trim().toUpperCase());
}

export function isValidPincode(value) {
  if (!value) return true;
  return PINCODE_REGEX.test(value.trim());
}

export function isValidIFSC(value) {
  if (!value) return true;
  return IFSC_REGEX.test(value.trim().toUpperCase());
}

export function isValidAadhaar(value) {
  if (!value) return true;
  return AADHAAR_REGEX.test(value.trim().replace(/\s/g, ''));
}

export function isPositiveNumber(value) {
  if (value === '' || value === null || value === undefined) return true;
  const num = Number(value);
  return !Number.isNaN(num) && num >= 0;
}

export function getRequiredAccountFields(accountType) {
  const common = {
    personalDetails: ['firstName', 'mobileNumber'],
  };

  if (accountType === 'supplier') {
    return {
      ...common,
      accountDetails: ['supplierName', 'supplierCode'],
    };
  }
  if (accountType === 'karagir') {
    return {
      ...common,
      accountDetails: ['karagirName', 'karagirCode', 'workType'],
    };
  }
  return {
    ...common,
    accountDetails: ['customerName', 'customerCode'],
  };
}

export function validateAccountForm(formData) {
  const errors = {};
  const { accountType, accountDetails, personalDetails, bankDetails, taxDetails, openingBalance } =
    formData;

  const required = getRequiredAccountFields(accountType);

  required.accountDetails?.forEach((field) => {
    if (!accountDetails?.[field]?.toString().trim()) {
      errors[`accountDetails.${field}`] = 'This field is required';
    }
  });

  required.personalDetails?.forEach((field) => {
    if (!personalDetails?.[field]?.toString().trim()) {
      errors[`personalDetails.${field}`] = 'This field is required';
    }
  });

  if (personalDetails?.mobileNumber && !isValidMobile(personalDetails.mobileNumber)) {
    errors['personalDetails.mobileNumber'] = 'Enter a valid 10-digit mobile number';
  }

  if (personalDetails?.alternateMobile && !isValidMobile(personalDetails.alternateMobile)) {
    errors['personalDetails.alternateMobile'] = 'Enter a valid 10-digit mobile number';
  }

  if (personalDetails?.email && !isValidEmail(personalDetails.email)) {
    errors['personalDetails.email'] = 'Enter a valid email address';
  }

  if (personalDetails?.pincode && !isValidPincode(personalDetails.pincode)) {
    errors['personalDetails.pincode'] = 'Enter a valid 6-digit pincode';
  }

  if (accountDetails?.aadhaarNumber && !isValidAadhaar(accountDetails.aadhaarNumber)) {
    errors['accountDetails.aadhaarNumber'] = 'Enter a valid 12-digit Aadhaar number';
  }

  const bankAccounts = Array.isArray(bankDetails?.accounts)
    ? bankDetails.accounts
    : bankDetails
      ? [bankDetails]
      : [];

  bankAccounts.forEach((account, index) => {
    if (account?.ifscCode && !isValidIFSC(account.ifscCode)) {
      errors[`bankDetails.accounts.${index}.ifscCode`] = 'Enter a valid IFSC code';
    }
  });

  if (taxDetails?.panNumber && !isValidPAN(taxDetails.panNumber)) {
    errors['taxDetails.panNumber'] = 'Enter a valid PAN (e.g. ABCDE1234F)';
  }

  if (taxDetails?.gstNumber && !isValidGST(taxDetails.gstNumber)) {
    errors['taxDetails.gstNumber'] = 'Enter a valid GST number';
  }

  ['gold', 'silver', 'amount'].forEach((key) => {
    const value = openingBalance?.[key]?.value;
    if (!isPositiveNumber(value)) {
      errors[`openingBalance.${key}.value`] = 'Enter a valid non-negative number';
    }
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateLogin(values) {
  const errors = {};
  if (!values.username?.trim()) {
    errors.username = 'Username or email is required';
  }
  if (!values.password) {
    errors.password = 'Password is required';
  } else if (values.password.length < 4) {
    errors.password = 'Password must be at least 4 characters';
  }
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
