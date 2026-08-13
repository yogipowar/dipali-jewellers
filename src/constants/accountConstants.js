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

export const createEmptyBankAccount = (overrides = {}) => ({
  id: `bank-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  bankName: '',
  accountHolderName: '',
  accountNumber: '',
  ifscCode: '',
  branchName: '',
  accountType: '',
  sameAsAccountName: false,
  ...overrides,
});

export const createEmptyPersonalDetails = (overrides = {}) => ({
  firstName: '',
  lastName: '',
  mobileNumber: '',
  alternateMobile: '',
  alternatePersonName: '',
  upiNumber: '',
  email: '',
  dateOfBirth: '',
  gender: '',
  temporaryAddress: '',
  permanentAddress: '',
  city: '',
  state: '',
  country: 'India',
  pincode: '',
  ...overrides,
});

export const createEmptyAccount = (accountType = ACCOUNT_TYPES.SUPPLIER) => ({
  id: null,
  accountType,
  accountDetails: getDefaultAccountDetails(accountType),
  personalDetails: createEmptyPersonalDetails(),
  bankDetails: {
    accounts: [createEmptyBankAccount()],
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

function getSharedAccountDetailFields() {
  return {
    aadhaarNumber: '',
    aadhaarPhoto: null,
    referenceSource: '',
  };
}

export function getDefaultAccountDetails(accountType) {
  const shared = getSharedAccountDetailFields();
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
        ...shared,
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
        ...shared,
      };
    case ACCOUNT_TYPES.CUSTOMER:
      return {
        customerName: '',
        customerCode: '',
        customerType: '',
        customerCategory: '',
        customerSource: '',
        customerReference: '',
        accountStatus: ACCOUNT_STATUS.ACTIVE,
        ...shared,
      };
    default:
      return { ...shared };
  }
}

/** Normalize legacy single bank object / address into current shape */
export function normalizeAccount(account) {
  if (!account) return createEmptyAccount();

  const personal = account.personalDetails || {};
  const bank = account.bankDetails || {};
  const details = account.accountDetails || {};

  let accounts = [];
  if (Array.isArray(bank.accounts) && bank.accounts.length > 0) {
    accounts = bank.accounts.map((row) => createEmptyBankAccount(row));
  } else if (bank.bankName || bank.accountNumber || bank.ifscCode || bank.accountHolderName) {
    accounts = [createEmptyBankAccount(bank)];
  } else {
    accounts = [createEmptyBankAccount()];
  }

  return {
    ...createEmptyAccount(account.accountType),
    ...account,
    accountDetails: {
      ...getDefaultAccountDetails(account.accountType),
      ...details,
      aadhaarNumber: details.aadhaarNumber || '',
      aadhaarPhoto: details.aadhaarPhoto || null,
      referenceSource: details.referenceSource || details.customerSource || '',
      customerReference: details.customerReference || '',
      customerSource: details.customerSource || details.referenceSource || '',
    },
    personalDetails: createEmptyPersonalDetails({
      ...personal,
      alternatePersonName: personal.alternatePersonName || '',
      upiNumber: personal.upiNumber || '',
      temporaryAddress: personal.temporaryAddress || personal.address || '',
      permanentAddress: personal.permanentAddress || '',
    }),
    bankDetails: { accounts },
  };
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
