"use client";

import { useMemo, useState } from "react";
import { Search, Trash2, X } from "lucide-react";
import { usePermissions } from "@/hooks/use-permissions";
import {
  AdminRoleDetailDto,
  PermissionGroupDto,
  UpdateRoleDto,
} from "@/types/account";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export function RoleEditorPanel({
  role,
  catalog,
  actorEffectiveLevel,
  canUpdate,
  canDelete,
  isUpdating,
  isDeleting,
  onSave,
  onDelete,
}: {
  role: AdminRoleDetailDto;
  catalog: PermissionGroupDto[];
  actorEffectiveLevel: number;
  canUpdate: boolean;
  canDelete: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  onSave: (payload: UpdateRoleDto) => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const { hasPermission } = usePermissions();
  const [displayName, setDisplayName] = useState(role.displayName);
  const [description, setDescription] = useState(role.description ?? "");
  const [hierarchyLevel, setHierarchyLevel] = useState(String(role.hierarchyLevel));
  const [selectedCodes, setSelectedCodes] = useState<Set<string>>(
    () => new Set(role.permissionCodes)
  );
  const [permSearch, setPermSearch] = useState("");
  const [showGrantedOnly, setShowGrantedOnly] = useState(false);

  const isEditable = canUpdate && role.canEdit;
  const maxAllowedLevel = Math.max(1, actorEffectiveLevel - 1);

  const isDirty = useMemo(() => {
    if (displayName.trim() !== role.displayName) return true;
    if ((description.trim() || "") !== (role.description || "")) return true;
    if (!role.isSystem && Number(hierarchyLevel) !== role.hierarchyLevel) return true;
    if (selectedCodes.size !== role.permissionCodes.length) return true;
    return role.permissionCodes.some((c) => !selectedCodes.has(c));
  }, [
    displayName,
    description,
    hierarchyLevel,
    selectedCodes,
    role.displayName,
    role.description,
    role.isSystem,
    role.hierarchyLevel,
    role.permissionCodes,
  ]);

  const filteredCatalog = useMemo(() => {
    const term = permSearch.trim().toLowerCase();
    return catalog
      .map((group) => ({
        ...group,
        permissions: group.permissions.filter((p) => {
          if (showGrantedOnly && !selectedCodes.has(p.code)) return false;
          if (!term) return true;
          return (
            p.name.toLowerCase().includes(term) ||
            p.code.toLowerCase().includes(term) ||
            group.module.toLowerCase().includes(term)
          );
        }),
      }))
      .filter((g) => g.permissions.length > 0);
  }, [catalog, permSearch, showGrantedOnly, selectedCodes]);

  const togglePermission = (code: string) => {
    if (!isEditable || !hasPermission(code)) return;
    setSelectedCodes((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  };

  const toggleModule = (group: PermissionGroupDto) => {
    if (!isEditable) return;
    const toggleable = group.permissions
      .map((p) => p.code)
      .filter((code) => hasPermission(code));
    if (toggleable.length === 0) return;

    const allChecked = toggleable.every((code) => selectedCodes.has(code));
    setSelectedCodes((prev) => {
      const next = new Set(prev);
      for (const code of toggleable) {
        if (allChecked) next.delete(code);
        else next.add(code);
      }
      return next;
    });
  };

  const resetChanges = () => {
    setDisplayName(role.displayName);
    setDescription(role.description ?? "");
    setHierarchyLevel(String(role.hierarchyLevel));
    setSelectedCodes(new Set(role.permissionCodes));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedLevel = Math.min(
      maxAllowedLevel,
      Math.max(1, Number(hierarchyLevel) || role.hierarchyLevel)
    );
    await onSave({
      displayName: displayName.trim(),
      description: description.trim() || undefined,
      hierarchyLevel: role.isSystem ? role.hierarchyLevel : parsedLevel,
      permissionCodes: Array.from(selectedCodes),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="sticky top-0 z-10 bg-card/95 backdrop-blur-sm border-b border-border/60 px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-lg font-bold truncate">{role.displayName}</h2>
            {role.isSystem && <Badge variant="secondary">Hệ thống</Badge>}
            {!role.canEdit && <Badge variant="outline">Chỉ xem</Badge>}
            {isDirty && (
              <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                • Có thay đổi chưa lưu
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground font-mono mt-0.5">
            {role.name} · Level {role.hierarchyLevel} · {role.userCount} tài khoản
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {canDelete && role.canDelete && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isDeleting}
              onClick={onDelete}
              className="text-destructive hover:text-destructive hover:bg-destructive/10 gap-1.5 rounded-xl cursor-pointer"
            >
              <Trash2 className="size-4" />
              <span>Xóa</span>
            </Button>
          )}
          {isEditable && isDirty && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetChanges}
              className="rounded-xl cursor-pointer"
            >
              Hoàn tác
            </Button>
          )}
          {isEditable && (
            <Button
              type="submit"
              size="sm"
              disabled={isUpdating || !displayName.trim() || !isDirty}
              className="rounded-xl cursor-pointer"
            >
              {isUpdating ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          )}
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-6">
        <div className="rounded-2xl border border-border/60 bg-muted/15 p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-3 space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Tên hiển thị
              </label>
              <Input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                disabled={!isEditable}
                required
                maxLength={100}
                className="h-9 rounded-xl bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Cấp bậc (1 - {role.isSystem ? 100 : maxAllowedLevel})
              </label>
              <Input
                type="number"
                min={1}
                max={role.isSystem ? 100 : maxAllowedLevel}
                value={hierarchyLevel}
                onChange={(e) => setHierarchyLevel(e.target.value)}
                disabled={!isEditable || role.isSystem}
                required
                className="h-9 rounded-xl bg-background"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Mô tả vai trò
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={!isEditable}
              rows={2}
              maxLength={500}
              className="rounded-xl bg-background resize-none"
              placeholder="Mô tả phạm vi trách nhiệm của vai trò..."
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-foreground">
                Ma trận Quyền hạn ({selectedCodes.size} đang bật)
              </h3>
              {!isEditable && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  Vai trò này ngang hoặc cao hơn cấp bậc của bạn nên ở chế độ chỉ xem.
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative w-full sm:w-56">
                <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                <Input
                  value={permSearch}
                  onChange={(e) => setPermSearch(e.target.value)}
                  placeholder="Tìm quyền..."
                  className="pl-8 pr-7 h-8 text-xs rounded-xl"
                />
                {permSearch && (
                  <button
                    type="button"
                    onClick={() => setPermSearch("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    aria-label="Xóa tìm kiếm quyền"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>

              <Button
                type="button"
                variant={showGrantedOnly ? "secondary" : "outline"}
                size="sm"
                onClick={() => setShowGrantedOnly((v) => !v)}
                className="h-8 text-xs rounded-xl cursor-pointer shrink-0"
              >
                {showGrantedOnly ? "Đang bật" : "Tất cả"}
              </Button>
            </div>
          </div>

          {filteredCatalog.length === 0 ? (
            <div className="p-8 text-center text-xs text-muted-foreground border border-dashed rounded-2xl">
              Không có quyền nào khớp bộ lọc.
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
              {filteredCatalog.map((group) => {
                const toggleableCodes = group.permissions
                  .map((p) => p.code)
                  .filter((c) => hasPermission(c));
                const enabledCount = group.permissions.filter((p) =>
                  selectedCodes.has(p.code)
                ).length;
                const allChecked =
                  toggleableCodes.length > 0 &&
                  toggleableCodes.every((c) => selectedCodes.has(c));

                return (
                  <div
                    key={group.module}
                    className="border border-border/60 rounded-2xl p-3.5 space-y-2.5 bg-muted/10 flex flex-col"
                  >
                    <div className="flex items-center justify-between pb-1.5 border-b border-border/50">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                          {group.module}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {enabledCount}/{group.permissions.length}
                        </span>
                      </div>

                      {isEditable && toggleableCodes.length > 0 && (
                        <button
                          type="button"
                          onClick={() => toggleModule(group)}
                          className="text-xs font-medium text-primary hover:underline cursor-pointer"
                        >
                          {allChecked ? "Bỏ chọn" : "Chọn hết"}
                        </button>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      {group.permissions.map((perm) => {
                        const checked = selectedCodes.has(perm.code);
                        const actorHolds = hasPermission(perm.code);
                        const disabled = !isEditable || !actorHolds;

                        return (
                          <label
                            key={perm.code}
                            title={
                              !actorHolds
                                ? "Bạn không sở hữu quyền này nên không thể cấp hoặc thu hồi"
                                : perm.description ?? undefined
                            }
                            className={cn(
                              "flex items-start gap-2.5 p-2 rounded-xl border text-xs transition-colors",
                              checked
                                ? "bg-primary/6 border-primary/30"
                                : "bg-card border-border/50",
                              disabled
                                ? "opacity-65 cursor-not-allowed"
                                : "cursor-pointer hover:border-primary/40"
                            )}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={disabled}
                              onChange={() => togglePermission(perm.code)}
                              className="mt-0.5 rounded border-border accent-primary"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="font-medium text-foreground leading-snug">
                                {perm.name}
                              </div>
                              <div className="text-[11px] text-muted-foreground font-mono truncate">
                                {perm.code}
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
