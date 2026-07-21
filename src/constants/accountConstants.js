export const ACCOUNT_TYPES = {
  SUPPLIER: 'supplier',
  KARAGIR: 'karagir',
  CUSTOMER: 'customer',
};

export const ACCOUNT_TYPE_LABELS = {
  supplier: 'Supplier',
  karagir: 'Karagir',
  customer: 'Customer',
};

export const ACCOUNT_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
};

export const BALANCE_TYPES = {
  DR: 'dr',
  CR: 'cr',
};

export const WORK_TYPES = [
  'Gold Jewellery',
  'Silver Jewellery',
  'Diamond Jewellery',
  'Repair Work',
  'Polishing',
  'Casting',
  'Other',
];

export const BANK_ACCOUNT_TYPES = [
  'Current Account',
  'Savings Account',
  'Other',
];

export const GST_REGISTRATION_TYPES = [
  'Registered',
  'Unregistered',
  'Composition',
  'Not Applicable',
];

export const TAX_CATEGORIES = [
  'Regular',
  'Composition',
  'Non-GST',
  'Other',
];

export const SUPPLIER_CATEGORIES = [
  'Gold Supplier',
  'Silver Supplier',
  'Diamond Supplier',
  'Gemstone Supplier',
  'General',
];

export const SUPPLIER_TYPES = [
  'Wholesale',
  'Retail',
  'Manufacturer',
  'Importer',
];

export const KARAGIR_CATEGORIES = [
  'Master Karagir',
  'Senior Karagir',
  'Junior Karagir',
  'Apprentice',
];

export const LABOUR_TYPES = [
  'Piece Rate',
  'Daily Wage',
  'Monthly Salary',
  'Contract',
];

export const CUSTOMER_TYPES = [
  'Retail',
  'Wholesale',
  'VIP',
  'Corporate',
];

export const CUSTOMER_CATEGORIES = [
  'Regular',
  'Premium',
  'Occasional',
  'New',
];

export const CUSTOMER_SOURCES = [
  'Walk-in',
  'Referral',
  'Online',
  'Exhibition',
  'Other',
];

export const GENDERS = ['Male', 'Female', 'Other'];

export const createEmptyOpeningBalance = () => ({
  gold: { value: 0, type: BALANCE_TYPES.DR },
  silver: { value: 0, type: BALANCE_TYPES.DR },
  amount: { value: 0, type: BALANCE_TYPES.DR },
});

export const createEmptyAccount = (accountType = ACCOUNT_TYPES.SUPPLIER) => ({
  id: null,
  accountType,
  accountDetails: getDefaultAccountDetails(accountType),
  personalDetails: {
    firstName: '',
    lastName: '',
    mobileNumber: '',
    alternateMobile: '',
    email: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    city: '',
    state: '',
    country: 'India',
    pincode: '',
  },
  bankDetails: {
    bankName: '',
    accountHolderName: '',
    accountNumber: '',
    ifscCode: '',
    branchName: '',
    accountType: '',
    sameAsAccountName: false,
  },
  taxDetails: {
    panNumber: '',
    gstNumber: '',
    gstRegistrationType: '',
    taxCategory: '',
  },
  openingBalance: createEmptyOpeningBalance(),
  status: ACCOUNT_STATUS.ACTIVE,
  createdAt: null,
  updatedAt: null,
});

export function getDefaultAccountDetails(accountType) {
  switch (accountType) {
    case ACCOUNT_TYPES.SUPPLIER:
      return {
        supplierName: '',
        supplierCode: '',
        supplierCategory: '',
        businessName: '',
        supplierType: '',
        contactPerson: '',
        accountStatus: ACCOUNT_STATUS.ACTIVE,
      };
    case ACCOUNT_TYPES.KARAGIR:
      return {
        karagirName: '',
        karagirCode: '',
        workType: '',
        specialization: '',
        karagirCategory: '',
        labourType: '',
        accountStatus: ACCOUNT_STATUS.ACTIVE,
      };
    case ACCOUNT_TYPES.CUSTOMER:
      return {
        customerName: '',
        customerCode: '',
        customerType: '',
        customerCategory: '',
        customerSource: '',
        accountStatus: ACCOUNT_STATUS.ACTIVE,
      };
    default:
      return {};
  }
}

export function getAccountDisplayName(account) {
  if (!account) return '—';
  const { accountType, accountDetails, personalDetails } = account;

  if (accountType === ACCOUNT_TYPES.SUPPLIER) {
    return accountDetails?.supplierName || accountDetails?.businessName || '—';
  }
  if (accountType === ACCOUNT_TYPES.KARAGIR) {
    return accountDetails?.karagirName || '—';
  }
  if (accountType === ACCOUNT_TYPES.CUSTOMER) {
    return (
      accountDetails?.customerName ||
      `${personalDetails?.firstName || ''} ${personalDetails?.lastName || ''}`.trim() ||
      '—'
    );
  }
  return '—';
}
