import { useCallback, useMemo } from "react";
import { useAuthStore } from "@/store/use-auth-store";
import { AppPermissions } from "@/types/auth";

export function usePermissions() {
  const user = useAuthStore((state) => state.user);

  const permissionSet = useMemo(
    () => new Set(user?.permissions ?? []),
    [user?.permissions]
  );

  const hasPermission = useCallback(
    (code: string) => permissionSet.has(code),
    [permissionSet]
  );

  const hasAnyPermission = useCallback(
    (codes: readonly string[]) => codes.some((code) => permissionSet.has(code)),
    [permissionSet]
  );

  const effectiveLevel = user?.hierarchyLevel ?? 0;
  const canAccessAdmin = permissionSet.has(AppPermissions.AdminPanel.Access);

  return {
    permissions: permissionSet,
    hasPermission,
    hasAnyPermission,
    effectiveLevel,
    canAccessAdmin,
  };
}
