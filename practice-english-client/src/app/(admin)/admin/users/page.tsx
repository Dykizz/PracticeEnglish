"use client";

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import {
  Eye,
  Lock,
  LogOut,
  Plus,
  Search,
  Shield,
  Trash2,
  Unlock,
  Users,
  X,
} from "lucide-react";
import { useAdminUsers } from "./hooks/useAdminUsers";
import { usePermissions } from "@/hooks/use-permissions";
import { useDebounce } from "@/hooks/use-debounce";
import { useAuthStore } from "@/store/use-auth-store";
import { AppPermissions } from "@/types/auth";
import { AdminUserListItemDto, AdminUserStatusFilter } from "@/types/account";
import { AdminEmptyState } from "@/components/admin/AdminEmptyState";
import { StatCard } from "@/components/admin/StatCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TablePaginationBar } from "@/components/ui/TablePaginationBar";
import { UserAvatar } from "./components/UserAvatar";
import {
  AssignRolesDialog,
  CreateUserDialog,
  LockUserDialog,
  UserDetailDialog,
} from "./components/UserDialogs";

const STATUS_FILTER_ITEMS: Record<string, string> = {
  [AdminUserStatusFilter.All]: "Tất cả trạng thái",
  [AdminUserStatusFilter.Active]: "Đang hoạt động",
  [AdminUserStatusFilter.Locked]: "Đã khóa",
  [AdminUserStatusFilter.PendingLink]: "Chờ liên kết Google",
};

function UserStatusBadge({ user }: { user: AdminUserListItemDto }) {
  if (!user.isActive) return <Badge variant="destructive">Đã khóa</Badge>;
  if (!user.isGoogleLinked && !user.lastLoginAt) {
    return <Badge variant="secondary">Chờ Google</Badge>;
  }
  return (
    <Badge
      variant="outline"
      className="border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
    >
      Hoạt động
    </Badge>
  );
}

export default function AdminUsersPage() {
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput.trim(), 300);
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<AdminUserStatusFilter>(
    AdminUserStatusFilter.All
  );

  const [detailUserId, setDetailUserId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [roleDialogUser, setRoleDialogUser] =
    useState<AdminUserListItemDto | null>(null);
  const [lockDialogUser, setLockDialogUser] =
    useState<AdminUserListItemDto | null>(null);

  const currentUserId = useAuthStore((s) => s.user?.id);
  const { hasPermission, effectiveLevel } = usePermissions();
  const canCreate = hasPermission(AppPermissions.Users.Create);
  const canAssignRole = hasPermission(AppPermissions.Users.AssignRole);
  const canLock = hasPermission(AppPermissions.Users.Lock);
  const canDelete = hasPermission(AppPermissions.Users.Delete);

  const {
    canView,
    usersPage,
    isLoading,
    isError,
    roles,
    userDetail,
    isLoadingDetail,
    createUser,
    isCreating,
    assignRoles,
    isAssigningRoles,
    setLockStatus,
    isLocking,
    revokeSession,
    deletePendingUser,
  } = useAdminUsers(
    {
      pageNumber,
      pageSize,
      search: debouncedSearch || undefined,
      roleId: roleFilter !== "all" ? roleFilter : undefined,
      status: statusFilter,
    },
    detailUserId
  );

  const roleFilterItems = useMemo(() => {
    const map: Record<string, string> = { all: "Tất cả vai trò" };
    for (const r of roles) {
      map[r.id] = `${r.displayName} (Lv.${r.hierarchyLevel})`;
    }
    return map;
  }, [roles]);

  if (!canView) {
    return (
      <div className="py-16 text-center text-sm text-muted-foreground">
        Bạn không có quyền xem danh sách tài khoản.
      </div>
    );
  }

  const assignableRoles = roles.filter((r) => r.hierarchyLevel < effectiveLevel);
  const hasActiveFilter =
    Boolean(searchInput.trim()) ||
    roleFilter !== "all" ||
    statusFilter !== AdminUserStatusFilter.All;

  const resetFilters = () => {
    setSearchInput("");
    setRoleFilter("all");
    setStatusFilter(AdminUserStatusFilter.All);
    setPageNumber(1);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <Users className="size-7 text-sky-600 dark:text-sky-400 shrink-0" />
            <span>Quản lý Tài khoản</span>
          </h1>
          <p className="text-sm md:text-base text-muted-foreground max-w-3xl leading-relaxed">
            Quản trị tài khoản học viên, nhân sự và phân vai trò theo cấp bậc (Cấp bậc của bạn: Level {effectiveLevel}).
          </p>
        </div>

        {canCreate && (
          <Button
            onClick={() => setCreateOpen(true)}
            className="w-full sm:w-auto gap-2 font-semibold shadow-xs rounded-xl h-9.5 sm:h-10 px-4 cursor-pointer text-xs sm:text-sm"
          >
            <Plus className="size-4" />
            <span>Tạo trước tài khoản</span>
          </Button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
        <StatCard
          title="Tổng tài khoản"
          value={usersPage?.totalItems ?? 0}
          desc="Tài khoản khớp bộ lọc hiện tại"
          icon={Users}
          color="bg-sky-500/10 text-sky-600 dark:text-sky-400"
          isLoading={isLoading}
        />
        <StatCard
          title="Vai trò cấp dưới"
          value={assignableRoles.length}
          desc="Số vai trò bạn có quyền phân bổ"
          icon={Shield}
          color="bg-purple-500/10 text-purple-600 dark:text-purple-400"
          isLoading={isLoading}
        />
        <StatCard
          title="Cấp bậc của bạn"
          value={`Level ${effectiveLevel}`}
          desc="Giới hạn quản lý tài khoản cấp thấp hơn"
          icon={Lock}
          color="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          className="col-span-2 sm:col-span-1"
        />
      </div>

      {/* Thanh tìm kiếm & bộ lọc */}
      <div className="bg-card border border-border/70 rounded-2xl p-3.5 sm:p-4 shadow-2xs flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <Input
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setPageNumber(1);
            }}
            placeholder="Tìm theo email hoặc họ tên..."
            className="pl-9 pr-9 h-10 rounded-xl bg-background/60"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                setPageNumber(1);
              }}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 size-6 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5">
          {roles.length > 0 && (
            <Select
              items={roleFilterItems}
              value={roleFilter}
              onValueChange={(val) => {
                setRoleFilter(val ?? "all");
                setPageNumber(1);
              }}
            >
              <SelectTrigger className="w-full sm:w-52 h-10 rounded-xl bg-background/60">
                <SelectValue placeholder="Tất cả vai trò" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả vai trò</SelectItem>
                {roles.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.displayName} (Lv.{r.hierarchyLevel})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <Select
            items={STATUS_FILTER_ITEMS}
            value={statusFilter}
            onValueChange={(val) => {
              setStatusFilter((val as AdminUserStatusFilter) ?? AdminUserStatusFilter.All);
              setPageNumber(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-48 h-10 rounded-xl bg-background/60">
              <SelectValue placeholder="Tất cả trạng thái" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(STATUS_FILTER_ITEMS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasActiveFilter && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="h-10 px-3 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Đặt lại
            </Button>
          )}
        </div>
      </div>

      {/* Bảng danh sách tài khoản */}
      <div className="bg-card border border-border/70 rounded-2xl shadow-2xs overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        ) : isError || !usersPage ? (
          <div className="p-12 text-center text-sm text-destructive">
            Không thể tải danh sách tài khoản. Vui lòng thử lại sau.
          </div>
        ) : usersPage.items.length === 0 ? (
          <AdminEmptyState
            icon={Users}
            title="Không tìm thấy tài khoản nào"
            description="Thử thay đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc hiện tại."
            className="border-0 rounded-none bg-transparent"
          >
            {hasActiveFilter && (
              <Button
                variant="outline"
                onClick={resetFilters}
                className="rounded-xl cursor-pointer mt-2"
              >
                Đặt lại bộ lọc
              </Button>
            )}
          </AdminEmptyState>
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30 hover:bg-muted/30">
                    <TableHead className="pl-5">Tài khoản</TableHead>
                    <TableHead>Vai trò & Cấp bậc</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead>Đăng nhập gần nhất</TableHead>
                    <TableHead className="text-right pr-5">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersPage.items.map((u) => {
                    const primaryRole = u.roles[0];
                    const extraRolesCount = Math.max(0, u.roles.length - 1);
                    const isSelf = u.id === currentUserId;

                    return (
                      <TableRow key={u.id} className="hover:bg-muted/30 transition-colors">
                        <TableCell className="pl-5 py-3.5">
                          <div className="flex items-center gap-3 min-w-0">
                            <UserAvatar
                              fullName={u.fullName}
                              email={u.email}
                              avatarUrl={u.avatarUrl}
                              isOnline={u.isOnline}
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-sm text-foreground truncate">
                                  {u.fullName || "(Chưa đặt tên)"}
                                </span>
                                {isSelf && (
                                  <span className="text-[11px] font-medium text-primary">(Bạn)</span>
                                )}
                              </div>
                              <div className="text-xs text-muted-foreground truncate">{u.email}</div>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex items-center gap-1.5 text-sm">
                            <span className="font-medium text-foreground">
                              {primaryRole ? primaryRole.displayName : "Chưa gán"}
                            </span>
                            {primaryRole && (
                              <span className="text-xs text-muted-foreground">
                                Lv.{primaryRole.hierarchyLevel}
                              </span>
                            )}
                            {extraRolesCount > 0 && (
                              <span className="text-xs font-medium text-primary">+{extraRolesCount}</span>
                            )}
                          </div>
                        </TableCell>

                        <TableCell>
                          <UserStatusBadge user={u} />
                        </TableCell>

                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                          {u.lastLoginAt
                            ? format(new Date(u.lastLoginAt), "dd/MM/yyyy HH:mm", { locale: vi })
                            : "Chưa đăng nhập"}
                        </TableCell>

                        <TableCell className="text-right pr-5">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Xem chi tiết"
                              aria-label="Xem chi tiết"
                              onClick={() => setDetailUserId(u.id)}
                              className="size-8 rounded-lg cursor-pointer text-muted-foreground hover:text-foreground"
                            >
                              <Eye className="size-4" />
                            </Button>

                            {canAssignRole && u.canManage && (
                              <Button
                                variant="ghost"
                                size="icon"
                                title="Phân vai trò"
                                aria-label="Phân vai trò"
                                onClick={() => setRoleDialogUser(u)}
                                className="size-8 rounded-lg cursor-pointer text-muted-foreground hover:text-primary"
                              >
                                <Shield className="size-4" />
                              </Button>
                            )}

                            {canLock && u.canManage && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  title={u.isActive ? "Khóa tài khoản" : "Mở khóa tài khoản"}
                                  aria-label={u.isActive ? "Khóa tài khoản" : "Mở khóa tài khoản"}
                                  onClick={() => setLockDialogUser(u)}
                                  className="size-8 rounded-lg cursor-pointer"
                                >
                                  {u.isActive ? (
                                    <Lock className="size-4 text-amber-600 dark:text-amber-400" />
                                  ) : (
                                    <Unlock className="size-4 text-emerald-600 dark:text-emerald-400" />
                                  )}
                                </Button>

                                <Button
                                  variant="ghost"
                                  size="icon"
                                  title="Thu hồi phiên đăng nhập"
                                  aria-label="Thu hồi phiên đăng nhập"
                                  onClick={() => revokeSession(u.id)}
                                  className="size-8 rounded-lg cursor-pointer text-muted-foreground hover:text-foreground"
                                >
                                  <LogOut className="size-4" />
                                </Button>
                              </>
                            )}

                            {canDelete && u.canDelete && (
                              <Button
                                variant="ghost"
                                size="icon"
                                title="Xóa tài khoản chưa kích hoạt"
                                aria-label="Xóa tài khoản chưa kích hoạt"
                                onClick={() => deletePendingUser(u.id)}
                                className="size-8 rounded-lg text-destructive hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                              >
                                <Trash2 className="size-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <div className="px-5 py-3.5 border-t border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-muted/10">
              <span className="text-xs text-muted-foreground">
                Tổng cộng <strong className="text-foreground">{usersPage.totalItems}</strong> tài khoản
              </span>
              <TablePaginationBar
                currentPage={usersPage.pageNumber}
                pageSize={usersPage.pageSize}
                pageSizeOptions={[10, 15, 25, 50]}
                totalPages={usersPage.totalPages}
                onPageChange={setPageNumber}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setPageNumber(1);
                }}
              />
            </div>
          </>
        )}
      </div>

      <UserDetailDialog
        open={!!detailUserId}
        onOpenChange={(open) => !open && setDetailUserId(null)}
        detail={userDetail}
        isLoading={isLoadingDetail}
      />

      {createOpen && (
        <CreateUserDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          assignableRoles={assignableRoles}
          isCreating={isCreating}
          onCreate={async (payload) => {
            await createUser(payload);
            setCreateOpen(false);
          }}
        />
      )}

      {roleDialogUser && (
        <AssignRolesDialog
          key={roleDialogUser.id}
          open={!!roleDialogUser}
          onOpenChange={(open) => !open && setRoleDialogUser(null)}
          user={roleDialogUser}
          assignableRoles={assignableRoles}
          isSaving={isAssigningRoles}
          onSave={async (roleIds) => {
            await assignRoles({ id: roleDialogUser.id, payload: { roleIds } });
            setRoleDialogUser(null);
          }}
        />
      )}

      {lockDialogUser && (
        <LockUserDialog
          key={lockDialogUser.id}
          open={!!lockDialogUser}
          onOpenChange={(open) => !open && setLockDialogUser(null)}
          user={lockDialogUser}
          isSaving={isLocking}
          onConfirm={async (isActive, reason) => {
            await setLockStatus({ id: lockDialogUser.id, payload: { isActive, reason } });
            setLockDialogUser(null);
          }}
        />
      )}
    </div>
  );
}
