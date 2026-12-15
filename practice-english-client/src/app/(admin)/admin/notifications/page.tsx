"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import {
  Megaphone,
  RefreshCw,
  Search,
  Send,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { AdminEmptyState } from "@/components/admin/AdminEmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { TablePaginationBar } from "@/components/ui/TablePaginationBar";
import { useDebounce } from "@/hooks/use-debounce";
import { usePermissions } from "@/hooks/use-permissions";
import { cn } from "@/lib/utils";
import { adminUsersService } from "@/services/admin-users-service";
import { AdminUserListItemDto } from "@/types/account";
import { AppPermissions } from "@/types/auth";
import {
  isSafeRelativeUrl,
  NOTIFICATION_TYPE_LABELS,
  NotificationType,
} from "@/types/notification";
import { useAdminNotifications } from "./hooks/useAdminNotifications";

const SCOPE_FILTER_ITEMS: Record<string, string> = {
  all: "Tất cả phạm vi",
  broadcast: "Toàn hệ thống",
  personal: "Cá nhân",
};

const TYPE_FILTER_ITEMS: Record<string, string> = {
  ALL: "Tất cả loại",
  ...NOTIFICATION_TYPE_LABELS,
};

const QUICK_ACTION_PATHS: ReadonlyArray<{ label: string; value: string }> = [
  { label: "Trang chủ", value: "/dashboard" },
  { label: "TOEIC L&R", value: "/toeic/lr" },
  { label: "Bài đọc", value: "/articles" },
  { label: "Từ vựng SRS", value: "/decks" },
  { label: "Ví Credit", value: "/credits" },
  { label: "Góp ý của tôi", value: "/feedbacks" },
];

export default function AdminNotificationsPage() {
  const { hasPermission } = usePermissions();
  const canSend = hasPermission(AppPermissions.Notifications.Send);
  const canDelete = hasPermission(AppPermissions.Notifications.Delete);
  const canSearchUsers = hasPermission(AppPermissions.Users.View);

  // Bộ lọc lịch sử thông báo
  const [scope, setScope] = useState<"all" | "broadcast" | "personal">("all");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 350);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // Biểu mẫu soạn thông báo mới
  const [isBroadcast, setIsBroadcast] = useState(true);
  const [selectedUsers, setSelectedUsers] = useState<
    Array<{ id: string; fullName: string; email: string }>
  >([]);
  const [userSearchInput, setUserSearchInput] = useState("");
  const debouncedUserSearch = useDebounce(userSearchInput, 300);
  const [notificationType, setNotificationType] = useState<NotificationType>(
    NotificationType.SystemAnnouncement
  );
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [actionUrl, setActionUrl] = useState("");

  const {
    canView,
    listData,
    isLoading,
    isFetching,
    isError,
    refetch,
    createNotification,
    isCreating,
    deleteNotification,
    isDeleting,
  } = useAdminNotifications({
    pageNumber,
    pageSize,
    scope,
    type: typeFilter === "ALL" ? undefined : (typeFilter as NotificationType),
    search: debouncedSearch || undefined,
  });

  const userSearchQuery = useQuery({
    queryKey: ["admin", "notifications", "user-lookup", debouncedUserSearch],
    queryFn: () =>
      adminUsersService.getUsers({
        pageNumber: 1,
        pageSize: 8,
        search: debouncedUserSearch.trim() || undefined,
      }),
    enabled: canSend && !isBroadcast && canSearchUsers,
    staleTime: 30 * 1000,
  });

  if (!canView) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        Bạn không có quyền xem quản lý thông báo hệ thống.
      </div>
    );
  }

  const trimmedTitle = title.trim();
  const trimmedContent = content.trim();
  const trimmedActionUrl = actionUrl.trim();
  const isActionUrlValid =
    trimmedActionUrl.length === 0 || isSafeRelativeUrl(trimmedActionUrl);

  const canSubmit =
    canSend &&
    !isCreating &&
    trimmedTitle.length >= 2 &&
    trimmedTitle.length <= 150 &&
    trimmedContent.length >= 5 &&
    trimmedContent.length <= 1000 &&
    isActionUrlValid &&
    (isBroadcast ||
      (selectedUsers.length >= 1 && selectedUsers.length <= 100));

  const handleToggleUser = (u: AdminUserListItemDto) => {
    setSelectedUsers((prev) => {
      if (prev.some((x) => x.id === u.id)) {
        return prev.filter((x) => x.id !== u.id);
      }
      if (prev.length >= 100) return prev;
      return [...prev, { id: u.id, fullName: u.fullName, email: u.email }];
    });
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    await createNotification({
      type: notificationType,
      isBroadcast,
      targetUserIds: isBroadcast ? undefined : selectedUsers.map((u) => u.id),
      title: trimmedTitle,
      content: trimmedContent,
      actionUrl: trimmedActionUrl || undefined,
    });

    setTitle("");
    setContent("");
    setActionUrl("");
    if (!isBroadcast) {
      setSelectedUsers([]);
    }
    setPageNumber(1);
    if (
      (isBroadcast && scope === "personal") ||
      (!isBroadcast && scope === "broadcast")
    ) {
      setScope("all");
    }
    if (typeFilter !== "ALL" && typeFilter !== notificationType) {
      setTypeFilter("ALL");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    await deleteNotification(deleteTargetId);
    setDeleteTargetId(null);
  };

  const items = listData?.items ?? [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/70 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
              <Megaphone className="size-5" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Thông báo hệ thống
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Chủ động phát thông báo tới toàn bộ người dùng hoặc nhóm tài khoản cụ thể qua kênh realtime SignalR.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="rounded-xl gap-2 cursor-pointer h-10 px-4 self-start sm:self-auto"
        >
          <RefreshCw className={cn("size-4", isFetching && "animate-spin")} />
          <span>Làm mới</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Cột Trái: Form phát thông báo */}
        {canSend && (
          <Card className="xl:col-span-5 rounded-2xl p-5 border-border/80 space-y-4">
            <div className="space-y-0.5">
              <h2 className="text-base font-bold text-foreground">
                Phát thông báo mới
              </h2>
              <p className="text-xs text-muted-foreground">
                Người dùng đang trực tuyến sẽ nhận thông báo tức thì trên Chuông ở Header.
              </p>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              {/* Chế độ nhận */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Đối tượng nhận
                </label>
                <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted/60 p-1 border border-border/60">
                  <button
                    type="button"
                    onClick={() => setIsBroadcast(true)}
                    className={cn(
                      "py-1.5 px-3 rounded-lg text-xs font-medium transition-all cursor-pointer",
                      isBroadcast
                        ? "bg-background text-foreground font-semibold shadow-2xs"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Toàn hệ thống
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsBroadcast(false)}
                    className={cn(
                      "py-1.5 px-3 rounded-lg text-xs font-medium transition-all cursor-pointer",
                      !isBroadcast
                        ? "bg-background text-foreground font-semibold shadow-2xs"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Cá nhân (tối đa 100)
                  </button>
                </div>
              </div>

              {/* Tìm & chọn user nếu gửi cá nhân */}
              {!isBroadcast && (
                <div className="space-y-2 rounded-xl border border-border/70 bg-muted/20 p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground">
                      Người nhận đã chọn ({selectedUsers.length}/100)
                    </span>
                    {selectedUsers.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedUsers([])}
                        className="text-[11px] text-muted-foreground hover:text-destructive cursor-pointer"
                      >
                        Bỏ chọn tất cả
                      </button>
                    )}
                  </div>

                  {selectedUsers.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                      {selectedUsers.map((u) => (
                        <span
                          key={u.id}
                          className="inline-flex items-center gap-1 rounded-lg bg-primary/10 text-primary px-2 py-0.5 text-[11px] font-medium"
                        >
                          <span className="truncate max-w-[140px]">
                            {u.fullName}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedUsers((prev) =>
                                prev.filter((x) => x.id !== u.id)
                              )
                            }
                            aria-label={`Xóa ${u.fullName}`}
                            className="hover:text-destructive cursor-pointer"
                          >
                            <X className="size-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {!canSearchUsers ? (
                    <p className="text-xs text-muted-foreground">
                      Tài khoản hiện tại chưa có quyền xem danh sách người dùng (`Users.View`) để chọn người nhận cụ thể.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      <div className="relative">
                        <Search className="size-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <Input
                          value={userSearchInput}
                          onChange={(e) => setUserSearchInput(e.target.value)}
                          placeholder="Tìm theo tên hoặc email..."
                          className="pl-8 h-8 text-xs rounded-lg bg-background"
                        />
                      </div>
                      <div className="max-h-36 overflow-y-auto rounded-lg border border-border/60 bg-background divide-y divide-border/50">
                        {userSearchQuery.isLoading ? (
                          <div className="p-2.5 text-xs text-muted-foreground">
                            Đang tìm người dùng...
                          </div>
                        ) : (userSearchQuery.data?.items.length ?? 0) === 0 ? (
                          <div className="p-2.5 text-xs text-muted-foreground">
                            Không tìm thấy tài khoản phù hợp.
                          </div>
                        ) : (
                          userSearchQuery.data?.items.map((u) => {
                            const isPicked = selectedUsers.some(
                              (x) => x.id === u.id
                            );
                            return (
                              <button
                                key={u.id}
                                type="button"
                                onClick={() => handleToggleUser(u)}
                                className={cn(
                                  "w-full text-left px-2.5 py-1.5 text-xs flex items-center justify-between gap-2 hover:bg-muted/50 cursor-pointer",
                                  isPicked && "bg-primary/6"
                                )}
                              >
                                <div className="min-w-0">
                                  <div className="font-medium text-foreground truncate">
                                    {u.fullName}
                                  </div>
                                  <div className="text-[11px] text-muted-foreground truncate">
                                    {u.email}
                                  </div>
                                </div>
                                <span
                                  className={cn(
                                    "text-[11px] font-semibold shrink-0",
                                    isPicked
                                      ? "text-primary"
                                      : "text-muted-foreground"
                                  )}
                                >
                                  {isPicked ? (
                                    "Đã chọn"
                                  ) : (
                                    <UserPlus className="size-3.5" />
                                  )}
                                </span>
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Phân loại */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Loại thông báo
                </label>
                <Select
                  items={NOTIFICATION_TYPE_LABELS}
                  value={notificationType}
                  onValueChange={(v) => {
                    if (v) setNotificationType(v as NotificationType);
                  }}
                >
                  <SelectTrigger className="h-9 rounded-xl text-xs sm:text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(NOTIFICATION_TYPE_LABELS).map(
                      ([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Tiêu đề */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-semibold text-foreground">
                    Tiêu đề *
                  </label>
                  <span className="text-[11px] text-muted-foreground tabular-nums">
                    {title.length}/150
                  </span>
                </div>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={150}
                  placeholder="Ví dụ: Ra mắt bộ đề TOEIC ETS 2026 mới"
                  className="h-9 rounded-xl text-sm"
                />
              </div>

              {/* Nội dung */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-semibold text-foreground">
                    Nội dung chi tiết *
                  </label>
                  <span className="text-[11px] text-muted-foreground tabular-nums">
                    {content.length}/1000
                  </span>
                </div>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  maxLength={1000}
                  rows={4}
                  placeholder="Nhập nội dung thông báo (tối thiểu 5 ký tự)..."
                  className="w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 resize-y min-h-[96px]"
                />
              </div>

              {/* Đường dẫn đích an toàn */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Đường dẫn đích nội bộ (tùy chọn)
                </label>
                <Input
                  value={actionUrl}
                  onChange={(e) => setActionUrl(e.target.value)}
                  maxLength={500}
                  placeholder="/toeic/lr hoặc /dashboard"
                  className={cn(
                    "h-9 rounded-xl text-xs font-mono",
                    !isActionUrlValid &&
                      "border-destructive focus-visible:ring-destructive/40"
                  )}
                />
                {!isActionUrlValid ? (
                  <p className="text-[11px] text-destructive">
                    Chỉ chấp nhận đường dẫn nội bộ hợp lệ bắt đầu bằng dấu &ldquo;/&rdquo; (không dùng URL ngoài).
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {QUICK_ACTION_PATHS.map((preset) => (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => setActionUrl(preset.value)}
                        className="px-2 py-0.5 rounded-md border border-border/70 bg-muted/40 hover:bg-muted text-[11px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <Button
                type="submit"
                disabled={!canSubmit}
                className="w-full rounded-xl gap-2 font-semibold h-10 cursor-pointer"
              >
                <Send className="size-4" />
                <span>
                  {isCreating
                    ? "Đang gửi..."
                    : isBroadcast
                      ? "Phát tới toàn hệ thống"
                      : `Gửi tới ${selectedUsers.length} người dùng`}
                </span>
              </Button>
            </form>
          </Card>
        )}

        {/* Cột Phải: Lịch sử thông báo */}
        <div
          className={cn(
            "space-y-4 min-w-0",
            canSend ? "xl:col-span-7" : "xl:col-span-12"
          )}
        >
          {/* Bộ lọc */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:flex-1 sm:min-w-[200px]">
              <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setPageNumber(1);
                }}
                placeholder="Tìm theo tiêu đề, nội dung, tên/email..."
                className="pl-9 h-9 rounded-xl text-sm"
              />
            </div>

            <Select
              items={SCOPE_FILTER_ITEMS}
              value={scope}
              onValueChange={(v) => {
                if (v) {
                  setScope(v as "all" | "broadcast" | "personal");
                  setPageNumber(1);
                }
              }}
            >
              <SelectTrigger className="w-[calc(50%-0.3125rem)] sm:w-[160px] h-9 rounded-xl text-xs sm:text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(SCOPE_FILTER_ITEMS).map(([val, label]) => (
                  <SelectItem key={val} value={val}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              items={TYPE_FILTER_ITEMS}
              value={typeFilter}
              onValueChange={(v) => {
                if (v) {
                  setTypeFilter(v);
                  setPageNumber(1);
                }
              }}
            >
              <SelectTrigger className="w-[calc(50%-0.3125rem)] sm:w-[175px] h-9 rounded-xl text-xs sm:text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(TYPE_FILTER_ITEMS).map(([val, label]) => (
                  <SelectItem key={val} value={val}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="space-y-2.5">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-24 w-full rounded-2xl" />
              ))}
            </div>
          ) : isError ? (
            <Card className="rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm text-destructive">
                Không thể tải lịch sử thông báo.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void refetch()}
                className="rounded-xl cursor-pointer"
              >
                Thử lại
              </Button>
            </Card>
          ) : items.length === 0 ? (
            <AdminEmptyState
              icon={Megaphone}
              title="Chưa có thông báo nào"
              description="Thử thay đổi bộ lọc hoặc phát thông báo đầu tiên cho người dùng."
            />
          ) : (
            <div className="space-y-3">
              <div className="rounded-2xl border border-border/75 bg-card overflow-hidden divide-y divide-border/60 shadow-2xs">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 flex items-start justify-between gap-3 hover:bg-muted/25 transition-colors"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant="outline" className="text-[11px]">
                          {item.isBroadcast ? "Toàn hệ thống" : "Cá nhân"}
                        </Badge>
                        <span>{NOTIFICATION_TYPE_LABELS[item.type]}</span>
                        <span className="tabular-nums">
                          •{" "}
                          {format(
                            new Date(item.createdAt),
                            "dd/MM/yyyy HH:mm",
                            { locale: vi }
                          )}
                        </span>
                        {item.createdByName && (
                          <span>• Bởi {item.createdByName}</span>
                        )}
                      </div>

                      <h3 className="text-sm font-semibold text-foreground break-words">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-muted-foreground break-words">
                        {item.content}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground pt-0.5">
                        {!item.isBroadcast && (
                          <span>
                            Người nhận:{" "}
                            <span className="font-medium text-foreground">
                              {item.targetUserName || "Người dùng"}
                            </span>
                            {item.targetUserEmail &&
                              ` (${item.targetUserEmail})`}
                            {item.isRead ? " • Đã đọc" : " • Chưa đọc"}
                          </span>
                        )}
                        {item.actionUrl && (
                          <span className="font-mono text-primary truncate max-w-[260px]">
                            → {item.actionUrl}
                          </span>
                        )}
                      </div>
                    </div>

                    {canDelete && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteTargetId(item.id)}
                        title="Xóa thông báo"
                        aria-label="Xóa thông báo"
                        className="size-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0 cursor-pointer"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              {listData && (
                <TablePaginationBar
                  currentPage={listData.pageNumber}
                  totalPages={listData.totalPages}
                  pageSize={listData.pageSize}
                  pageSizeOptions={[10, 15, 30, 50]}
                  onPageChange={setPageNumber}
                  onPageSizeChange={(newSize) => {
                    setPageSize(newSize);
                    setPageNumber(1);
                  }}
                />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Hộp thoại xác nhận xóa */}
      <Dialog
        open={Boolean(deleteTargetId)}
        onOpenChange={(open) => {
          if (!open) setDeleteTargetId(null);
        }}
      >
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Xác nhận thu hồi thông báo</DialogTitle>
            <DialogDescription>
              Thông báo sẽ bị xóa khỏi danh sách của người nhận và lịch sử quản trị. Thao tác này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTargetId(null)}
              disabled={isDeleting}
              className="rounded-xl cursor-pointer"
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void handleConfirmDelete()}
              disabled={isDeleting}
              className="rounded-xl cursor-pointer"
            >
              {isDeleting ? "Đang xóa..." : "Xóa thông báo"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
