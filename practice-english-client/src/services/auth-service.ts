import { apiClient } from "@/lib/api-client";
import { GoogleLoginDto, UserDto } from "@/types/auth";
import { ApiResponse } from "@/types/api";

export const authService = {
  async loginWithGoogle(idToken: string): Promise<UserDto> {
    const payload: GoogleLoginDto = { idToken };
    const response = await apiClient.post<ApiResponse<UserDto>>("/auth/google", payload);
    if (!response.data.data) {
      throw new Error(response.data.message || "Đăng nhập thất bại.");
    }
    return response.data.data;
  },

  async refreshToken(): Promise<UserDto> {
    const response = await apiClient.post<ApiResponse<UserDto>>("/auth/refresh-token");
    if (!response.data.data) {
      throw new Error(response.data.message || "Phiên đăng nhập đã hết hạn.");
    }
    return response.data.data;
  },

  async logout(): Promise<void> {
    await apiClient.post<ApiResponse>("/auth/logout");
  },
};
