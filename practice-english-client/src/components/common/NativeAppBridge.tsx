"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import {
  isNativeApp,
  registerAndroidBackHandler,
  syncNativeStatusBar,
} from "@/lib/native-bridge";

/**
 * Kết nối các sự kiện hệ thống khi web chạy bên trong vỏ ứng dụng Capacitor:
 * - Đồng bộ màu chữ Status Bar theo Dark/Light Mode.
 * - Xử lý nút Back vật lý trên Android quay lại lịch sử trang thay vì thoát app.
 */
export function NativeAppBridge() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!isNativeApp()) return;
    void syncNativeStatusBar(resolvedTheme);
  }, [resolvedTheme]);

  useEffect(() => {
    if (!isNativeApp()) return;
    let cleanup: (() => void) | undefined;
    let disposed = false;

    void registerAndroidBackHandler().then((removeListener) => {
      if (disposed) {
        removeListener();
      } else {
        cleanup = removeListener;
      }
    });

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return null;
}
