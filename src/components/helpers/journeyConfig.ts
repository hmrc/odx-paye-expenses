export type CaseTypeId = 'PSUB' | 'FRE' | 'MILEAGE';

export type JourneyConfig = {
  caseType: string;
  id: CaseTypeId;
  shuttering?: {
    featureID: string;
  };
  askHmrcSubLink?: string;
};

export type CaseTypeConfig = {
  caseType: string;
  id: CaseTypeId;
};

export const DEFAULT_CASE_TYPE: CaseTypeConfig = {
  caseType: 'HMRC-Expense-Work-Claim',
  id: 'FRE'
};

export const JOURNEY_CONFIG: Record<string, JourneyConfig> = {
  'fees-subscriptions': {
    caseType: 'HMRC-Expense-Work-ExpenseType-PSubs',
    id: 'PSUB',
    shuttering: {
      featureID: 'PSUB'
    }
  },
  'flat-rate-expenses': {
    caseType: 'HMRC-Expense-Work-Claim',
    id: 'FRE',
    shuttering: {
      featureID: 'Expense'
    }
  },
  mileage: {
    caseType: 'HMRC-Expense-Work-ExpenseType-Mileage',
    id: 'MILEAGE',
    shuttering: {
      featureID: 'Mileage'
    }
  }
};
