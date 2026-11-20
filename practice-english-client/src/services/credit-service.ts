import { apiClient } from "@/lib/api-client";
import { ApiResponse, PagedResult } from "@/types/api";
import {
  AdjustUserCreditRequestDto,
  AdminCreditStatsDto,
  AdminCreditStatsQueryParams,
  AdminUserWalletDto,
  AdminWalletQueryParams,
  AiCreditSettingDto,
  CreditTransactionDto,
  CreditTransactionQueryParams,
  UpdateAiCreditSettingRequestDto,
  UserCreditWalletDto,
} from "@/types/credit";

export const creditService = {
  async getMyWallet(): Promise<UserCreditWalletDto> {
    const res = await apiClient.get<ApiResponse<UserCreditWalletDto>>(
      "/credits/me"
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || "Không thể tải thông tin AI Credit.");
    }
    return res.data.data;
  },

  async getMyTransactions(
    params?: CreditTransactionQueryParams
  ): Promise<PagedResult<CreditTransactionDto>> {
    const res = await apiClient.get<
      ApiResponse<PagedResult<CreditTransactionDto>>
    >("/credits/me/transactions", { params });
    if (!res.data.success || !res.data.data) {
      throw new Error(
        res.data.message || "Không thể tải lịch sử giao dịch AI Credit."
      );
    }
    return res.data.data;
  },

  async getAdminSettings(): Promise<AiCreditSettingDto> {
    const res = await apiClient.get<ApiResponse<AiCreditSettingDto>>(
      "/admin/credits/settings"
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(
        res.data.message || "Không thể tải cấu hình AI Credit."
      );
    }
    return res.data.data;
  },

  async updateAdminSettings(
    payload: UpdateAiCreditSettingRequestDto
  ): Promise<AiCreditSettingDto> {
    const res = await apiClient.put<ApiResponse<AiCreditSettingDto>>(
      "/admin/credits/settings",
      payload
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(
        res.data.message || "Không thể cập nhật cấu hình AI Credit."
      );
    }
    return res.data.data;
  },

  async getAdminWallets(
    params?: AdminWalletQueryParams
  ): Promise<PagedResult<AdminUserWalletDto>> {
    const res = await apiClient.get<
      ApiResponse<PagedResult<AdminUserWalletDto>>
    >("/admin/credits/wallets", { params });
    if (!res.data.success || !res.data.data) {
      throw new Error(
        res.data.message || "Không thể tải danh sách ví AI Credit."
      );
    }
    return res.data.data;
  },

  async adjustUserCredit(
    payload: AdjustUserCreditRequestDto
  ): Promise<AdminUserWalletDto> {
    const res = await apiClient.post<ApiResponse<AdminUserWalletDto>>(
      "/admin/credits/adjust",
      payload
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(
        res.data.message || "Không thể điều chỉnh AI Credit."
      );
    }
    return res.data.data;
  },

  async getAdminTransactions(
    params?: CreditTransactionQueryParams
  ): Promise<PagedResult<CreditTransactionDto>> {
    const res = await apiClient.get<
      ApiResponse<PagedResult<CreditTransactionDto>>
    >("/admin/credits/transactions", { params });
    if (!res.data.success || !res.data.data) {
      throw new Error(
        res.data.message || "Không thể tải nhật ký giao dịch AI Credit."
      );
    }
    return res.data.data;
  },

  async getAdminStats(
    params?: AdminCreditStatsQueryParams
  ): Promise<AdminCreditStatsDto> {
    const res = await apiClient.get<ApiResponse<AdminCreditStatsDto>>(
      "/admin/credits/stats",
      { params }
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(
        res.data.message || "Không thể tải thống kê AI Credit."
      );
    }
    return res.data.data;
  },
};
