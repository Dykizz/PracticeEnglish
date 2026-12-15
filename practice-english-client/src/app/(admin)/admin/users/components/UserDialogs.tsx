"use client";

import { useState } from "react";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { Loader2 } from "lucide-react";
import {
  AdminRoleListItemDto,
  AdminUserDetailDto,
  AdminUserListItemDto,
  CreateAdminUserDto,
} from "@/types/account";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UserAvatar } from "./UserAvatar";

function toggleSetValue(prev: Set<string>, id: string): Set<string> {
  const next = new Set(prev);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

function RoleCheckboxList({
  roles,
  selectedRoleIds,
  onToggle,
}: {
  roles: AdminRoleListItemDto[];
  selectedRoleIds: Set<string>;
  onToggle: (roleId: string) => void;
}) {
  return (
    <div className="space-y-1.5 max-h-60 overflow-y-auto border border-border/60 rounded-xl p-2.5 bg-muted/15">
      {roles.map((r) => (
        <label
          key={r.id}
          className="flex items-center justify-between gap-2 text-sm cursor-pointer p-2 rounded-lg hover:bg-card transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={selectedRoleIds.has(r.id)}
              onChange={() => onToggle(r.id)}
              className="accent-primary rounded"
            />
            <span className="font-medium">{r.displayName}</span>
          </div>
          <span className="text-xs text-muted-foreground font-medium">
            Lv.{r.hierarchyLevel}
          </span>
        </label>
      ))}
    </div>
  );
}

function formatDateTime(value?: string | null): string {
  if (!value) return "Chưa ghi nhận";
  return format(new Date(value), "dd/MM/yyyy HH:mm", { locale: vi });
}

export function UserDetailDialog({
  open,
  onOpenChange,
  detail,
  isLoading,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  detail?: AdminUserDetailDto;
  isLoading: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 gap-0 overflow-hidden rounded-2xl border-border/70">
        <DialogHeader className="px-6 py-5 border-b border-border/60 bg-muted/20 pr-12">
          <DialogTitle className="text-lg font-bold text-foreground">
            Chi tiết tài khoản
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground mt-1">
            Thông tin hồ sơ, vai trò phân cấp và thống kê học tập.
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 space-y-5 text-sm max-h-[70vh] overflow-y-auto">
          {isLoading || !detail ? (
            <div className="space-y-3">
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
              <div className="grid grid-cols-2 gap-3">
                <Skeleton className="h-16 w-full rounded-xl" />
                <Skeleton className="h-16 w-full rounded-xl" />
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/15 p-3.5">
                <div className="flex items-center gap-3.5 min-w-0">
                  <UserAvatar
                    fullName={detail.fullName}
                    email={detail.email}
                    avatarUrl={detail.avatarUrl}
                    sizeClass="size-12"
                    isOnline={detail.isOnline}
                  />
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-bold text-base text-foreground truncate">
                      {detail.fullName || "(Chưa đặt tên)"}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {detail.email}
                    </div>
                  </div>
                </div>

                {!detail.isActive ? (
                  <Badge variant="destructive" className="shrink-0">
                    Đã khóa
                  </Badge>
                ) : !detail.isGoogleLinked && !detail.lastLoginAt ? (
                  <Badge variant="secondary" className="shrink-0">
                    Chờ Google
                  </Badge>
                ) : (
                  <Badge
                    variant="outline"
                    className="shrink-0 border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  >
                    Hoạt động
                  </Badge>
                )}
              </div>

              {!detail.isActive && detail.lockedReason && (
                <div className="rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-destructive text-xs space-y-1">
                  <div className="font-semibold">Lý do khóa tài khoản</div>
                  <p className="text-foreground/90 leading-relaxed">
                    {detail.lockedReason}
                  </p>
                  <div className="text-[11px] text-muted-foreground pt-0.5 flex flex-wrap gap-x-3">
                    {detail.lockedByName && (
                      <span>Thực hiện bởi: {detail.lockedByName}</span>
                    )}
                    {detail.lockedAt && (
                      <span>Thời điểm: {formatDateTime(detail.lockedAt)}</span>
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Vai trò phân cấp
                  </span>
                  <span className="text-xs font-semibold text-primary">
                    Cấp bậc hiệu lực: Lv.{detail.effectiveLevel}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {detail.roles.map((r) => (
                    <Badge key={r.id} variant="outline" className="font-medium">
                      {r.displayName} (Lv.{r.hierarchyLevel})
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-xl border border-border/50 bg-muted/15 px-3 py-2">
                  <span className="text-muted-foreground block">Ngày tạo</span>
                  <span className="font-medium text-foreground">
                    {formatDateTime(detail.createdAt)}
                  </span>
                </div>
                <div className="rounded-xl border border-border/50 bg-muted/15 px-3 py-2">
                  <span className="text-muted-foreground block">
                    Đăng nhập cuối
                  </span>
                  <span className="font-medium text-foreground">
                    {formatDateTime(detail.lastLoginAt)}
                  </span>
                </div>
                <div className="rounded-xl border border-border/50 bg-muted/15 px-3 py-2">
                  <span className="text-muted-foreground block">
                    Mục tiêu ngày
                  </span>
                  <span className="font-medium text-foreground">
                    {detail.dailyGoal > 0 ? detail.dailyGoal : 20} thẻ / ngày
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                  Thống kê học tập
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <StatMiniBox
                    label="Số ngày đã học"
                    value={detail.studyStats.totalStudyDays}
                  />
                  <StatMiniBox
                    label="Thẻ đã ôn tập"
                    value={detail.studyStats.totalCardsReviewed}
                  />
                  <StatMiniBox
                    label="Bộ từ vựng đã tạo"
                    value={detail.studyStats.createdDecksCount}
                  />
                  <StatMiniBox
                    label="Lượt thi TOEIC"
                    value={detail.studyStats.toeicSessionsCount}
                  />
                </div>
              </div>
            </>
          )}
        </div>

        <div className="px-6 py-4 bg-muted/20 border-t border-border/60 flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="rounded-xl cursor-pointer"
          >
            Đóng
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function StatMiniBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border/60 bg-muted/20 px-3.5 py-2.5">
      <span className="text-xs text-muted-foreground block">{label}</span>
      <span className="text-lg font-bold tabular-nums text-foreground">
        {value}
      </span>
    </div>
  );
}

export function CreateUserDialog({
  open,
  onOpenChange,
  assignableRoles,
  isCreating,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  assignableRoles: AdminRoleListItemDto[];
  isCreating: boolean;
  onCreate: (payload: CreateAdminUserDto) => Promise<void>;
}) {
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [selectedRoleIds, setSelectedRoleIds] = useState<Set<string>>(() => {
    const defaultUser = assignableRoles.find((r) => r.name === "User");
    return defaultUser ? new Set([defaultUser.id]) : new Set();
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onCreate({
      email: email.trim(),
      fullName: fullName.trim(),
      roleIds: Array.from(selectedRoleIds),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 gap-0 overflow-hidden rounded-2xl border-border/70">
        <form onSubmit={handleSubmit} className="flex flex-col">
          <DialogHeader className="px-6 py-5 border-b border-border/60 bg-muted/20 pr-12">
            <DialogTitle className="text-lg font-bold text-foreground">
              Tạo trước tài khoản
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Khi người dùng đăng nhập Google lần đầu bằng Email này, hệ thống sẽ tự động liên kết và kích hoạt đúng vai trò đã gán.
            </DialogDescription>
          </DialogHeader>

          <div className="p-6 space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-foreground">
                Email Google <span className="text-destructive">*</span>
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@gmail.com"
                required
                className="rounded-xl h-10"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-foreground">
                Họ và tên
              </label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nguyễn Văn A"
                maxLength={150}
                className="rounded-xl h-10"
              />
            </div>

            {assignableRoles.length > 0 && (
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-foreground">
                  Vai trò ban đầu
                </label>
                <RoleCheckboxList
                  roles={assignableRoles}
                  selectedRoleIds={selectedRoleIds}
                  onToggle={(id) =>
                    setSelectedRoleIds((prev) => toggleSetValue(prev, id))
                  }
                />
              </div>
            )}
          </div>

          <div className="px-6 py-4 bg-muted/20 border-t border-border/60 flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={isCreating}
              className="rounded-xl cursor-pointer"
            >
              Hủy bỏ
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isCreating || !email.trim()}
              className="gap-2 rounded-xl px-4 cursor-pointer"
            >
              {isCreating && <Loader2 className="size-4 animate-spin" />}
              <span>Tạo tài khoản</span>
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AssignRolesDialog({
  open,
  onOpenChange,
  user,
  assignableRoles,
  isSaving,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: AdminUserListItemDto;
  assignableRoles: AdminRoleListItemDto[];
  isSaving: boolean;
  onSave: (roleIds: string[]) => Promise<void>;
}) {
  const [selectedRoleIds, setSelectedRoleIds] = useState<Set<string>>(
    () => new Set(user.roles.map((r) => r.id))
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(Array.from(selectedRoleIds));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0 overflow-hidden rounded-2xl border-border/70">
        <form onSubmit={handleSubmit} className="flex flex-col">
          <DialogHeader className="px-6 py-5 border-b border-border/60 bg-muted/20 pr-12">
            <DialogTitle className="text-lg font-bold text-foreground">
              Phân vai trò tài khoản
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              {user.email}
            </DialogDescription>
          </DialogHeader>

          <div className="p-6">
            <RoleCheckboxList
              roles={assignableRoles}
              selectedRoleIds={selectedRoleIds}
              onToggle={(id) =>
                setSelectedRoleIds((prev) => toggleSetValue(prev, id))
              }
            />
          </div>

          <div className="px-6 py-4 bg-muted/20 border-t border-border/60 flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
              className="rounded-xl cursor-pointer"
            >
              Hủy bỏ
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSaving || selectedRoleIds.size === 0}
              className="gap-2 rounded-xl px-4 cursor-pointer"
            >
              {isSaving && <Loader2 className="size-4 animate-spin" />}
              <span>Lưu vai trò</span>
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function LockUserDialog({
  open,
  onOpenChange,
  user,
  isSaving,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: AdminUserListItemDto;
  isSaving: boolean;
  onConfirm: (isActive: boolean, reason?: string) => Promise<void>;
}) {
  const willLock = user.isActive;
  const [reason, setReason] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onConfirm(!willLock, willLock ? reason.trim() : undefined);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0 overflow-hidden rounded-2xl border-border/70">
        <form onSubmit={handleSubmit} className="flex flex-col">
          <DialogHeader className="px-6 py-5 border-b border-border/60 bg-muted/20 pr-12">
            <DialogTitle className="text-lg font-bold text-foreground">
              {willLock ? "Khóa tài khoản" : "Mở khóa tài khoản"}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              {willLock
                ? `Tài khoản ${user.email} sẽ bị đăng xuất và chặn truy cập ngay lập tức.`
                : `Khôi phục quyền truy cập cho tài khoản ${user.email}.`}
            </DialogDescription>
          </DialogHeader>

          {willLock && (
            <div className="p-6 space-y-1.5">
              <label className="text-sm font-semibold text-foreground">
                Lý do khóa tài khoản <span className="text-destructive">*</span>
              </label>
              <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
                maxLength={500}
                rows={3}
                className="rounded-xl resize-none"
                placeholder="Nhập lý do khóa tài khoản..."
              />
            </div>
          )}

          <div className="px-6 py-4 bg-muted/20 border-t border-border/60 flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
              className="rounded-xl cursor-pointer"
            >
              Hủy bỏ
            </Button>
            <Button
              type="submit"
              size="sm"
              variant={willLock ? "destructive" : "default"}
              disabled={isSaving || (willLock && !reason.trim())}
              className="gap-2 rounded-xl px-4 cursor-pointer"
            >
              {isSaving && <Loader2 className="size-4 animate-spin" />}
              <span>{willLock ? "Xác nhận khóa" : "Xác nhận mở khóa"}</span>
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
