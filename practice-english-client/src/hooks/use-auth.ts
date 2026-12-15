import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";
import { authService } from "@/services/auth-service";
import { useAuthStore } from "@/store/use-auth-store";
import { CredentialResponse } from "@react-oauth/google";

export function useAuth() {
  const [loading, setLoading] = useState(false);
  const setUser = useAuthStore((state) => state.setUser);
  const logoutState = useAuthStore((state) => state.logoutState);
  const queryClient = useQueryClient();
  const router = useRouter();

  const handleGoogleSuccess = async (
    credentialResponse: CredentialResponse,
    redirectToDashboard = true,
  ): Promise<boolean> => {
    if (!credentialResponse.credential) {
      toast.error("Không nhận được Google ID Token hợp lệ.");
      return false;
    }

    setLoading(true);

    try {
      const user = await authService.loginWithGoogle(
        credentialResponse.credential,
      );

      setUser(user, { isInteractive: true });
      toast.success(`Đăng nhập thành công! Chào mừng ${user.fullName}`);
      if (redirectToDashboard) {
        router.push("/dashboard");
      }
      return true;
    } catch (err: unknown) {
      console.error("Google Login Error:", err);
      if (!axios.isAxiosError(err)) {
        const message =
          err instanceof Error
            ? err.message
            : "Đăng nhập thất bại! Vui lòng thử lại sau.";
        toast.error(message);
      }
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    toast.error("Đăng nhập bằng Google thất bại hoặc bị hủy.");
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await authService.logout();
      toast.success("Đã đăng xuất thành công.");
    } catch (err) {
      console.error("Logout Error:", err);
    } finally {
      logoutState();
      queryClient.clear();
      setLoading(false);
      router.replace("/");
    }
  };

  return {
    handleGoogleSuccess,
    handleGoogleError,
    handleLogout,
    loading,
  };
}
