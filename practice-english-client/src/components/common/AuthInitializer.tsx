"use client";

import { useEffect, useRef } from "react";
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
    // Tránh việc React Strict Mode trong môi trường Dev kích hoạt useEffect 2 lần làm lặp request
    if (isInitialized.current) return;
    isInitialized.current = true;

    const initAuth = async () => {
      try {
        const user = await authService.refreshToken();
        setUser(user);
      } catch {
        logoutState();
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, [setUser, logoutState, setLoading]);

  return <>{children}</>;
}
