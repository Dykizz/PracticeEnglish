import { apiClient } from "@/lib/api-client";
import { ApiResponse } from "@/types/api";
import {
  AccountProfileDto,
  UpdateAccountProfileDto,
  UserSessionDto,
} from "@/types/account";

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

  async getSessions(): Promise<UserSessionDto[]> {
    const res = await apiClient.get<ApiResponse<UserSessionDto[]>>("/account/sessions");
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || "Không thể tải danh sách thiết bị.");
    }
    return res.data.data;
  },

  async revokeSession(sessionId: string): Promise<void> {
    const res = await apiClient.delete<ApiResponse>(`/account/sessions/${sessionId}`);
    if (!res.data.success) {
      throw new Error(res.data.message || "Không thể đăng xuất thiết bị.");
    }
  },

  async revokeOtherSessions(): Promise<number> {
    const res = await apiClient.delete<ApiResponse<number>>("/account/sessions/others");
    if (!res.data.success) {
      throw new Error(res.data.message || "Không thể đăng xuất các thiết bị khác.");
    }
    return res.data.data ?? 0;
  },
};
