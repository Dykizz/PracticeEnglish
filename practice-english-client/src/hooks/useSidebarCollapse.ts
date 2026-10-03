"use client";

import { useSyncExternalStore } from "react";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("sidebar-state-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("sidebar-state-change", callback);
  };
}

export function useSidebarCollapse(storageKey: string, defaultValue = false) {
  const isCollapsed = useSyncExternalStore(
    subscribe,
    () => {
      try {
        const item = localStorage.getItem(storageKey);
        return item !== null ? item === "true" : defaultValue;
      } catch {
        return defaultValue;
      }
    },
    () => defaultValue
  );

  const toggleSidebar = () => {
    try {
      const next = !isCollapsed;
      localStorage.setItem(storageKey, String(next));
      window.dispatchEvent(new Event("sidebar-state-change"));
    } catch {
      // Ignore in restricted environments
    }
  };

  return [isCollapsed, toggleSidebar] as const;
}
