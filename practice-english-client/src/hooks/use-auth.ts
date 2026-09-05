import { useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth-service";
import { useAuthStore } from "@/store/use-auth-store";
import { CredentialResponse } from "@react-oauth/google";

export function useAuth() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setUser = useAuthStore((state) => state.setUser);
  const logoutState = useAuthStore((state) => state.logoutState);
  const router = useRouter();

  const handleGoogleSuccess = async (
    credentialResponse: CredentialResponse,
  ) => {
    if (!credentialResponse.credential) {
      setError("Không nhận được Google ID Token hợp lệ.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const user = await authService.loginWithGoogle(
        credentialResponse.credential,
      );

      setUser(user);
      router.push("/dashboard");
    } catch (err) {
      console.error("Google Login Error:", err);
      setError("Đăng nhập thất bại! Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    setError("Xác thực Google bị hủy hoặc gặp lỗi.");
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await authService.logout();
    } catch (err) {
      console.error("Logout Error:", err);
    } finally {
      logoutState();
      setLoading(false);
      router.push("/dashboard");
    }
  };

  return {
    handleGoogleSuccess,
    handleGoogleError,
    handleLogout,
    loading,
    error,
  };
}
