import { apiClient, setAccessToken } from "@/lib/api-client";
import { GoogleLoginDto, UserDto } from "@/types/auth";

export const authService = {
  async loginWithGoogle(idToken: string): Promise<UserDto> {
    const payload: GoogleLoginDto = { idToken };
    const response = await apiClient.post<UserDto>("/auth/google", payload);

    if (response.data?.token) {
      setAccessToken(response.data.token);
    }

    return response.data;
  },

  async refreshToken(): Promise<UserDto> {
    const response = await apiClient.post<UserDto>("/auth/refresh-token");

    if (response.data?.token) {
      setAccessToken(response.data.token);
    }

    return response.data;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post("/auth/logout");
    } finally {
      setAccessToken(null);
    }
  },
};
