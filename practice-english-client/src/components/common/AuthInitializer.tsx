"use client";

import { useEffect, useRef } from "react";
import axios from "axios";
import { toast } from "sonner";
import { authService } from "@/services/auth-service";
import { useAuthStore } from "@/store/use-auth-store";

export default function AuthInitializer({
  children,
}: {
  children: React.ReactNode;
}) {
  const setUser = useAuthStore((state) => state.setUser);
  const logoutState = useAuthStore((state) => state.logoutState);
  const setLoading = useAuthStore((state) => state.setLoading);
  const isInitialized = useRef(false);

  useEffect(() => {
    if (isInitialized.current) return;
    isInitialized.current = true;

    const initAuth = async () => {
      try {
        const user = await authService.refreshToken();
        setUser(user);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 429) {
          toast.warning("Bạn thao tác tải lại trang quá nhanh. Vui lòng đợi vài giây rồi thử lại.");
        } else {
          logoutState();
        }
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, [setUser, logoutState, setLoading]);

  return <>{children}</>;
}
