import { apiClient } from "@/lib/api-client";
import { ApiResponse } from "@/types/api";
import { AccountProfileDto, UpdateAccountProfileDto } from "@/types/account";

export const accountService = {
  async getMe(): Promise<AccountProfileDto> {
    const res = await apiClient.get<ApiResponse<AccountProfileDto>>("/account/me");
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || "Không thể tải thông tin tài khoản.");
    }
    return res.data.data;
  },

  async updateMe(payload: UpdateAccountProfileDto): Promise<AccountProfileDto> {
    const res = await apiClient.patch<ApiResponse<AccountProfileDto>>(
      "/account/me",
      payload
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || "Không thể cập nhật thông tin tài khoản.");
    }
    return res.data.data;
  },
};
