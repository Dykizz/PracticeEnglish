"use client";

import { useState } from "react";
import { Lock, Plus, Shield } from "lucide-react";
import { useAdminRoles } from "./hooks/useAdminRoles";
import { usePermissions } from "@/hooks/use-permissions";
import { AppPermissions } from "@/types/auth";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { RoleEditorPanel } from "./components/RoleEditorPanel";
import { CreateRoleDialog } from "./components/CreateRoleDialog";

export default function AdminRolesPage() {
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const { hasPermission, effectiveLevel } = usePermissions();
  const canCreate = hasPermission(AppPermissions.Roles.Create);
  const canUpdate = hasPermission(AppPermissions.Roles.Update);
  const canDelete = hasPermission(AppPermissions.Roles.Delete);

  const {
    canView,
    catalog,
    roles,
    activeRoleId,
    isLoadingRoles,
    isErrorRoles,
    roleDetail,
    isLoadingDetail,
    createRole,
    isCreating,
    updateRole,
    isUpdating,
    deleteRole,
    isDeleting,
  } = useAdminRoles(selectedRoleId);

  const effectiveDetail =
    roleDetail && roleDetail.id === activeRoleId ? roleDetail : undefined;

  if (!canView) {
    return (
      <div className="py-16 text-center text-sm text-muted-foreground">
        Bạn không có quyền xem trang phân quyền & vai trò.
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <Shield className="size-7 text-purple-600 dark:text-purple-400 shrink-0" />
            <span>Phân quyền & Vai trò</span>
          </h1>
          <p className="text-sm md:text-base text-muted-foreground max-w-3xl leading-relaxed">
            Quản lý cấu trúc vai trò phân cấp và ma trận quyền hạn. Cấp bậc hiện tại của bạn: Level {effectiveLevel}.
          </p>
        </div>

        {canCreate && (
          <Button
            onClick={() => setCreateOpen(true)}
            className="w-full sm:w-auto gap-2 font-semibold shadow-xs rounded-xl h-9.5 sm:h-10 px-4 cursor-pointer text-xs sm:text-sm"
          >
            <Plus className="size-4" />
            <span>Tạo vai trò mới</span>
          </Button>
        )}
      </div>

      {isLoadingRoles ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Skeleton className="lg:col-span-4 xl:col-span-3 h-96 rounded-2xl" />
          <Skeleton className="lg:col-span-8 xl:col-span-9 h-[520px] rounded-2xl" />
        </div>
      ) : isErrorRoles ? (
        <div className="p-8 text-center text-sm text-destructive border rounded-2xl bg-card">
          Không thể tải dữ liệu phân quyền. Vui lòng thử lại sau.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-4 bg-card border border-border/70 rounded-2xl p-3 shadow-2xs space-y-2">
            <div className="px-2 py-1.5 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Vai trò ({roles.length})
              </span>
              <span className="text-[11px] text-muted-foreground">
                Theo cấp bậc
              </span>
            </div>

            <div className="space-y-1.5">
              {roles.map((role) => {
                const isSelected = role.id === activeRoleId;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRoleId(role.id)}
                    className={cn(
                      "w-full text-left p-3 rounded-xl border transition-all cursor-pointer space-y-1.5 relative",
                      isSelected
                        ? "bg-primary/10 border-primary/40 shadow-2xs"
                        : "border-transparent hover:bg-muted/60"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {!role.canEdit && (
                          <Lock className="size-3.5 text-muted-foreground shrink-0" />
                        )}
                        <span
                          className={cn(
                            "font-semibold text-sm truncate",
                            isSelected ? "text-primary" : "text-foreground"
                          )}
                        >
                          {role.displayName}
                        </span>
                      </div>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-muted text-muted-foreground shrink-0">
                        Lv.{role.hierarchyLevel}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="truncate font-mono">{role.name}</span>
                      <span className="shrink-0">
                        {role.userCount} user · {role.permissionCount} quyền
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          <div className="lg:col-span-8 xl:col-span-9 bg-card border border-border/70 rounded-2xl shadow-2xs overflow-hidden">
            {!activeRoleId ? (
              <div className="p-12 text-center text-sm text-muted-foreground">
                Chọn một vai trò bên trái để xem chi tiết.
              </div>
            ) : isLoadingDetail || !effectiveDetail ? (
              <div className="p-6 space-y-4">
                <Skeleton className="h-10 w-64 rounded-xl" />
                <Skeleton className="h-28 w-full rounded-xl" />
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
                  <Skeleton className="h-44 w-full rounded-xl" />
                  <Skeleton className="h-44 w-full rounded-xl" />
                </div>
              </div>
            ) : (
              <RoleEditorPanel
                key={
                  effectiveDetail.id +
                  effectiveDetail.displayName +
                  effectiveDetail.hierarchyLevel +
                  effectiveDetail.permissionCodes.join(",")
                }
                role={effectiveDetail}
                catalog={catalog}
                actorEffectiveLevel={effectiveLevel}
                canUpdate={canUpdate}
                canDelete={canDelete}
                isUpdating={isUpdating}
                isDeleting={isDeleting}
                onSave={async (payload) => {
                  await updateRole({ id: effectiveDetail.id, payload });
                }}
                onDelete={async () => {
                  await deleteRole(effectiveDetail.id);
                  setSelectedRoleId(null);
                }}
              />
            )}
          </div>
        </div>
      )}

      {createOpen && (
        <CreateRoleDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          roles={roles}
          actorEffectiveLevel={effectiveLevel}
          isCreating={isCreating}
          onCreate={async (payload) => {
            const created = await createRole(payload);
            setSelectedRoleId(created.id);
            setCreateOpen(false);
          }}
        />
      )}
    </div>
  );
}
