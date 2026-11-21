"use client";

import { useSyncExternalStore } from "react";

/**
 * Lắng nghe media query chuẩn React 19 (dùng useSyncExternalStore, tránh cascading render).
 * Chỉ dùng cho logic/prop JS (ví dụ numberOfMonths, auto-close drawer), không dùng thay CSS responsive.
 */
export function useMediaQuery(query: string, serverFallback = false): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onStoreChange);
      return () => media.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia(query).matches,
    () => serverFallback
  );
}

export function useIsDesktopMd(): boolean {
  return useMediaQuery("(min-width: 768px)", true);
}

export function useIsDesktopLg(): boolean {
  return useMediaQuery("(min-width: 1024px)", true);
}
