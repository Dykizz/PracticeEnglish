"use client";

import { useEffect } from "react";

/**
 * Đăng ký Service Worker tối giản để hỗ trợ cài đặt PWA Standalone
 * và hiển thị trang ngoại tuyến khi mất mạng.
 */
export function PwaRegistrar() {
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      process.env.NODE_ENV !== "production"
    ) {
      return;
    }

    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .catch((error) => {
      console.error("Service Worker registration failed:", error);
    });
  }, []);

  return null;
}
