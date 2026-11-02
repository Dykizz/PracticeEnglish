"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * Hook chuẩn React 18 & 19 giúp kiểm tra môi trường Client (Hydration)
 * mà KHÔNG gây ra lỗi Cascading Render (tránh gọi setState đồng bộ trong useEffect).
 * 
 * @returns boolean: true khi component đang chạy trên trình duyệt (client), false khi chạy trên SSR.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,  // Trạng thái Client (trình duyệt)
    () => false  // Trạng thái Server (SSR)
  );
}

