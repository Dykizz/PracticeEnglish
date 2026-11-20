export enum CreditTransactionType {
  SignupBonus = "SignupBonus",
  AdminAdjustment = "AdminAdjustment",
  AiUsage = "AiUsage",
}

export interface UserCreditWalletDto {
  balance: number;
  reservedBalance: number;
  availableBalance: number;
  minRequiredBalance: number;
  isCreditSystemEnabled: boolean;
  isBypassed: boolean;
  updatedAt: string;
}

export interface CreditTransactionDto {
  id: string;
  userId: string;
  userEmail: string;
  userFullName: string;
  type: CreditTransactionType;
  amount: number;
  balanceAfter: number;
  description: string;
  createdByName?: string | null;
  createdAt: string;
}

export interface CreditTransactionQueryParams {
  pageNumber?: number;
  pageSize?: number;
  search?: string;
  type?: CreditTransactionType;
}

export interface AiCreditSettingDto {
  isCreditSystemEnabled: boolean;
  inputTokenRate: number;
  outputTokenRate: number;
  minRequiredBalance: number;
  signupBonusCredits: number;
  updatedAt: string;
}

export interface UpdateAiCreditSettingRequestDto {
  isCreditSystemEnabled: boolean;
  inputTokenRate: number;
  outputTokenRate: number;
  minRequiredBalance: number;
  signupBonusCredits: number;
}

export interface AdminUserWalletDto {
  userId: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  balance: number;
  reservedBalance: number;
  availableBalance: number;
  updatedAt: string;
}

export interface AdminWalletQueryParams {
  pageNumber?: number;
  pageSize?: number;
  search?: string;
  onlyLowBalance?: boolean;
}

export interface AdjustUserCreditRequestDto {
  userId: string;
  amount: number;
  description: string;
}

export interface AdminCreditStatsQueryParams {
  fromUtc?: string;
  toUtc?: string;
}

export interface AdminCreditStatsDto {
  totalConsumed: number;
  aiUsageCount: number;
  totalGranted: number;
  totalRevoked: number;
  netFlow: number;
}
