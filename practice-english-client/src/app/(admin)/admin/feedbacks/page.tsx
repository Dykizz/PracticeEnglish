"use client";

import { useState } from "react";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import {
  CheckCircle2,
  Clock,
  Inbox,
  MessageSquareText,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  useAdminFeedbackDetail,
  useAdminFeedbacks,
} from "./hooks/useAdminFeedbacks";
import {
  FeedbackDetailModal,
  FeedbackDetailPanel,
} from "./components/FeedbackDetailPanel";
import { usePermissions } from "@/hooks/use-permissions";
import { useDebounce } from "@/hooks/use-debounce";
import { cn } from "@/lib/utils";
import { AppPermissions } from "@/types/auth";
import {
  FEEDBACK_CATEGORY_LABELS,
  FEEDBACK_STATUS_BADGE_CLASSES,
  FEEDBACK_STATUS_LABELS,
  FeedbackCategory,
  FeedbackSourceFilter,
  FeedbackStatus,
  FeedbackSummaryCountsDto,
  parseFeedbackContent,
} from "@/types/feedback";
import { AdminEmptyState } from "@/components/admin/AdminEmptyState";
import { StatCard } from "@/components/admin/StatCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TablePaginationBar } from "@/components/ui/TablePaginationBar";

const STATUS_FILTER_ITEMS: Record<string, string> = {
  all: "Tất cả trạng thái",
  [FeedbackStatus.New]: FEEDBACK_STATUS_LABELS[FeedbackStatus.New],
  [FeedbackStatus.InProgress]: FEEDBACK_STATUS_LABELS[FeedbackStatus.InProgress],
  [FeedbackStatus.Resolved]: FEEDBACK_STATUS_LABELS[FeedbackStatus.Resolved],
  [FeedbackStatus.Closed]: FEEDBACK_STATUS_LABELS[FeedbackStatus.Closed],
};

const CATEGORY_FILTER_ITEMS: Record<string, string> = {
  all: "Tất cả phân loại",
  [FeedbackCategory.BugReport]:
    FEEDBACK_CATEGORY_LABELS[FeedbackCategory.BugReport],
  [FeedbackCategory.FeatureRequest]:
    FEEDBACK_CATEGORY_LABELS[FeedbackCategory.FeatureRequest],
  [FeedbackCategory.ContentIssue]:
    FEEDBACK_CATEGORY_LABELS[FeedbackCategory.ContentIssue],
  [FeedbackCategory.Experience]:
    FEEDBACK_CATEGORY_LABELS[FeedbackCategory.Experience],
  [FeedbackCategory.Other]: FEEDBACK_CATEGORY_LABELS[FeedbackCategory.Other],
};

const SOURCE_FILTER_ITEMS: Record<string, string> = {
  [FeedbackSourceFilter.All]: "Tất cả người gửi",
  [FeedbackSourceFilter.User]: "Tài khoản đã đăng nhập",
  [FeedbackSourceFilter.Anonymous]: "Khách ẩn danh",
};

const STAT_FILTER_CARDS: ReadonlyArray<{
  status: string;
  title: string;
  desc: string;
  countKey: keyof FeedbackSummaryCountsDto;
  icon: typeof Inbox;
  color: string;
  activeRing: string;
}> = [
  {
    status: "all",
    title: "Tổng góp ý",
    desc: "Toàn bộ ý kiến đã tiếp nhận",
    countKey: "total",
    icon: Inbox,
    color: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
    activeRing: "ring-1 ring-primary/40",
  },
  {
    status: FeedbackStatus.New,
    title: "Mới tiếp nhận",
    desc: "Chưa phân loại hoặc xử lý",
    countKey: "newCount",
    icon: Sparkles,
    color: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
    activeRing: "ring-1 ring-sky-500/50",
  },
  {
    status: FeedbackStatus.InProgress,
    title: "Đang xử lý",
    desc: "Đang kiểm tra và trao đổi",
    countKey: "inProgressCount",
    icon: Clock,
    color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    activeRing: "ring-1 ring-amber-500/50",
  },
  {
    status: FeedbackStatus.Resolved,
    title: "Đã giải quyết",
    desc: "Đã xử lý xong cho người dùng",
    countKey: "resolvedCount",
    icon: CheckCircle2,
    color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    activeRing: "ring-1 ring-emerald-500/50",
  },
];

export default function AdminFeedbacksPage() {
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput.trim(), 300);

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [sourceFilter, setSourceFilter] = useState<FeedbackSourceFilter>(
    FeedbackSourceFilter.All
  );
  const [onlyUnread, setOnlyUnread] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    label: string;
  } | null>(null);

  const { hasPermission } = usePermissions();
  const canManage = hasPermission(AppPermissions.Feedbacks.Manage);
  const canDelete = hasPermission(AppPermissions.Feedbacks.Delete);

  const queryParams = {
    pageNumber,
    pageSize,
    status:
      statusFilter !== "all" ? (statusFilter as FeedbackStatus) : undefined,
    category:
      categoryFilter !== "all"
        ? (categoryFilter as FeedbackCategory)
        : undefined,
    source: sourceFilter,
    search: debouncedSearch || undefined,
    onlyUnread: onlyUnread || undefined,
  };

  const {
    canView,
    listData,
    isLoading,
    isFetching,
    isError,
    refetch,
    updateStatus,
    isUpdatingStatus,
    sendAdminMessage,
    isSendingMessage,
    deleteFeedback,
    isDeleting,
  } = useAdminFeedbacks(queryParams);

  const page = listData?.page;
  const summary = listData?.summary;
  const items = page?.items ?? [];

  // Chỉ chọn khi Admin chủ động click (không auto-select mục đầu để tránh tự đánh dấu đã đọc)
  const effectiveSelectedId =
    selectedId && items.some((item) => item.id === selectedId)
      ? selectedId
      : null;

  const { detail, isLoadingDetail, isFetchingDetail, refetchDetail } =
    useAdminFeedbackDetail(effectiveSelectedId, canView);

  if (!canView) {
    return (
      <div className="py-16 text-center text-sm text-muted-foreground">
        Bạn không có quyền xem danh sách góp ý người dùng.
      </div>
    );
  }

  const hasActiveFilter =
    Boolean(searchInput.trim()) ||
    statusFilter !== "all" ||
    categoryFilter !== "all" ||
    sourceFilter !== FeedbackSourceFilter.All ||
    onlyUnread;

  const resetFilters = () => {
    setSearchInput("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setSourceFilter(FeedbackSourceFilter.All);
    setOnlyUnread(false);
    setPageNumber(1);
  };

  const handleSelectItem = (id: string) => {
    setSelectedId(id);
    if (
      typeof window !== "undefined" &&
      !window.matchMedia("(min-width: 1024px)").matches
    ) {
      setMobileDetailOpen(true);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteFeedback(deleteTarget.id);
    if (selectedId === deleteTarget.id) {
      setSelectedId(null);
      setMobileDetailOpen(false);
    }
    setDeleteTarget(null);
  };

  const isDetailSynced = Boolean(
    effectiveSelectedId && detail?.id === effectiveSelectedId
  );
  const syncedDetail = isDetailSynced ? detail : undefined;
  const isDetailSyncLoading =
    Boolean(effectiveSelectedId) && (isLoadingDetail || !isDetailSynced);
  const isRefreshing = isFetching || isFetchingDetail;

  const handleRefresh = () => {
    void refetch();
    if (effectiveSelectedId) {
      void refetchDetail();
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <MessageSquareText className="size-7 text-cyan-600 dark:text-cyan-400 shrink-0" />
            <span>Góp ý người dùng</span>
          </h1>
          <p className="text-sm md:text-base text-muted-foreground max-w-3xl leading-relaxed">
            Theo dõi báo lỗi, đề xuất cải tiến và trao đổi 2 chiều với người dùng.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={handleRefresh}
          disabled={isRefreshing}
          title="Tải lại danh sách và trao đổi mới nhất"
          className="w-full sm:w-auto rounded-xl gap-2 font-medium cursor-pointer h-10 px-4"
        >
          <RefreshCw className={cn("size-4", isRefreshing && "animate-spin")} />
          <span>Làm mới</span>
        </Button>
      </div>

      {/* 4 Thẻ thống kê nhanh (click để lọc trạng thái) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {STAT_FILTER_CARDS.map((card) => (
          <button
            key={card.status}
            type="button"
            onClick={() => {
              setStatusFilter(card.status);
              setPageNumber(1);
            }}
            className="text-left cursor-pointer rounded-2xl sm:rounded-3xl focus:outline-none"
          >
            <StatCard
              title={card.title}
              value={summary?.[card.countKey] ?? 0}
              desc={card.desc}
              icon={card.icon}
              color={card.color}
              isLoading={isLoading}
              className={
                statusFilter === card.status ? card.activeRing : undefined
              }
            />
          </button>
        ))}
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
            placeholder="Tìm theo nội dung, email, trang..."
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
          <Select
            items={STATUS_FILTER_ITEMS}
            value={statusFilter}
            onValueChange={(val) => {
              setStatusFilter(val ?? "all");
              setPageNumber(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-44 h-10 rounded-xl bg-background/60">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(STATUS_FILTER_ITEMS).map(([val, label]) => (
                <SelectItem key={val} value={val}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            items={CATEGORY_FILTER_ITEMS}
            value={categoryFilter}
            onValueChange={(val) => {
              setCategoryFilter(val ?? "all");
              setPageNumber(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-44 h-10 rounded-xl bg-background/60">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(CATEGORY_FILTER_ITEMS).map(([val, label]) => (
                <SelectItem key={val} value={val}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            items={SOURCE_FILTER_ITEMS}
            value={sourceFilter}
            onValueChange={(val) => {
              setSourceFilter(
                (val as FeedbackSourceFilter) ?? FeedbackSourceFilter.All
              );
              setPageNumber(1);
            }}
          >
            <SelectTrigger className="col-span-2 sm:col-span-1 w-full sm:w-48 h-10 rounded-xl bg-background/60">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(SOURCE_FILTER_ITEMS).map(([val, label]) => (
                <SelectItem key={val} value={val}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <UnreadFilterButton
            active={onlyUnread}
            unreadCount={summary?.unreadCount}
            onToggle={() => {
              setOnlyUnread((prev) => !prev);
              setPageNumber(1);
            }}
          />

          {hasActiveFilter && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="col-span-2 sm:col-span-1 h-10 rounded-xl text-xs cursor-pointer"
            >
              Đặt lại
            </Button>
          )}
        </div>
      </div>

      {/* Nội dung chính: Main-Sub Split View */}
      {isError ? (
        <div className="py-12 text-center rounded-2xl border border-border/70 bg-card space-y-3">
          <p className="text-sm text-destructive">
            Không thể tải danh sách góp ý.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="rounded-xl cursor-pointer"
          >
            Thử lại
          </Button>
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-5 xl:col-span-4 space-y-2.5">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24 w-full rounded-2xl" />
            ))}
          </div>
          <div className="hidden lg:block lg:col-span-7 xl:col-span-8">
            <Skeleton className="h-[460px] w-full rounded-2xl" />
          </div>
        </div>
      ) : items.length === 0 ? (
        <AdminEmptyState
          icon={MessageSquareText}
          title="Chưa có góp ý nào"
          description={
            hasActiveFilter
              ? "Không có góp ý nào khớp với bộ lọc hiện tại."
              : "Khi người dùng hoặc khách ẩn danh gửi góp ý, danh sách sẽ hiển thị tại đây."
          }
        >
          <UnreadFilterButton
            active={onlyUnread}
            unreadCount={summary?.unreadCount}
            onToggle={() => {
              setOnlyUnread((prev) => !prev);
              setPageNumber(1);
            }}
          />

          {hasActiveFilter && (
            <Button
              type="button"
              variant="outline"
              onClick={resetFilters}
              className="rounded-xl cursor-pointer"
            >
              Xóa bộ lọc
            </Button>
          )}
        </AdminEmptyState>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Cột Trái (Main): Danh sách góp ý thu gọn */}
          <div className="lg:col-span-5 xl:col-span-4 space-y-3 min-w-0">
            <div className="rounded-2xl border border-border/75 bg-card overflow-hidden divide-y divide-border/60 lg:max-h-[calc(100vh-16rem)] lg:overflow-y-auto shadow-2xs">
              {items.map((item) => {
                const isSelected = item.id === effectiveSelectedId;
                const parsed = parseFeedbackContent(item.content);

                return (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSelectItem(item.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleSelectItem(item.id);
                      }
                    }}
                    className={cn(
                      "w-full text-left p-3.5 transition-colors cursor-pointer space-y-1.5 border-l-3",
                      isSelected
                        ? "bg-primary/6 border-l-primary"
                        : "border-l-transparent hover:bg-muted/35"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground truncate">
                        {item.isUnread && (
                          <span
                            title="Chưa đọc hoặc có phản hồi mới từ người dùng"
                            className="size-2 rounded-full bg-primary shrink-0"
                          />
                        )}
                        <span className="truncate">
                          {item.isAnonymous
                            ? item.contactEmail || "Khách ẩn danh"
                            : item.userFullName || item.userEmail || "Thành viên"}
                        </span>
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[10px] px-1.5 py-0",
                            FEEDBACK_STATUS_BADGE_CLASSES[item.status]
                          )}
                        >
                          {FEEDBACK_STATUS_LABELS[item.status]}
                        </Badge>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteTarget({
                                id: item.id,
                                label: item.userFullName || "Khách ẩn danh",
                              });
                            }}
                            aria-label="Xóa góp ý"
                            title="Xóa góp ý"
                            className="lg:hidden size-6 rounded-md flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {parsed.context && (
                      <div className="text-[11px] font-semibold text-primary truncate">
                        {parsed.context}
                      </div>
                    )}

                    <p
                      className={cn(
                        "text-xs sm:text-sm text-foreground/90 line-clamp-2 break-words leading-snug",
                        item.isUnread && "font-semibold"
                      )}
                    >
                      {parsed.body}
                    </p>

                    <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground pt-0.5">
                      <span className="truncate">
                        {FEEDBACK_CATEGORY_LABELS[item.category]}
                        {item.attachmentCount > 0 &&
                          ` • ${item.attachmentCount} ảnh`}
                        {item.messageCount > 0 &&
                          ` • ${item.messageCount} trao đổi`}
                      </span>
                      <span className="tabular-nums shrink-0">
                        {format(new Date(item.createdAt), "dd/MM HH:mm", {
                          locale: vi,
                        })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {page && page.totalPages > 0 && (
              <TablePaginationBar
                currentPage={page.pageNumber}
                totalPages={page.totalPages}
                pageSize={page.pageSize}
                pageSizeOptions={[10, 15, 30, 50]}
                onPageChange={setPageNumber}
                onPageSizeChange={(nextSize) => {
                  setPageSize(nextSize);
                  setPageNumber(1);
                }}
              />
            )}
          </div>

          {/* Cột Phải (Sub): Chi tiết & Hội thoại 2 chiều cố định trên Desktop */}
          <div className="hidden lg:block lg:col-span-7 xl:col-span-8 lg:sticky lg:top-4 min-w-0">
            <FeedbackDetailPanel
              detail={syncedDetail}
              isLoading={isDetailSyncLoading}
              hasSelection={Boolean(effectiveSelectedId)}
              canManage={canManage}
              canDelete={canDelete}
              isUpdatingStatus={isUpdatingStatus}
              isSendingMessage={isSendingMessage}
              onUpdateStatus={(id, status) =>
                updateStatus({ id, payload: { status } })
              }
              onSendMessage={(id, payload) =>
                sendAdminMessage({ id, payload })
              }
              onRequestDelete={(d) =>
                setDeleteTarget({
                  id: d.id,
                  label: d.userFullName || "Khách ẩn danh",
                })
              }
            />
          </div>
        </div>
      )}

      {/* Modal chi tiết dành riêng cho màn hình Mobile (< lg) */}
      <FeedbackDetailModal
        open={mobileDetailOpen && Boolean(effectiveSelectedId)}
        onOpenChange={setMobileDetailOpen}
        detail={syncedDetail}
        isLoading={isDetailSyncLoading}
        canManage={canManage}
        canDelete={canDelete}
        isUpdatingStatus={isUpdatingStatus}
        isSendingMessage={isSendingMessage}
        onUpdateStatus={(id, status) =>
          updateStatus({ id, payload: { status } })
        }
        onSendMessage={(id, payload) => sendAdminMessage({ id, payload })}
        onRequestDelete={(d) => {
          setMobileDetailOpen(false);
          setDeleteTarget({
            id: d.id,
            label: d.userFullName || "Khách ẩn danh",
          });
        }}
      />

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md rounded-2xl p-5 gap-4">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">
              Xác nhận xóa góp ý
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Góp ý của{" "}
              <span className="font-semibold text-foreground">
                {deleteTarget?.label}
              </span>{" "}
              và toàn bộ ảnh đính kèm (nếu có) sẽ bị xóa vĩnh viễn.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
              className="rounded-xl cursor-pointer"
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="rounded-xl cursor-pointer"
            >
              {isDeleting ? "Đang xóa..." : "Xóa vĩnh viễn"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function UnreadFilterButton({
  active,
  unreadCount,
  onToggle,
}: {
  active: boolean;
  unreadCount?: number;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "inline-flex items-center gap-2 h-10 px-3.5 rounded-xl text-xs sm:text-sm font-medium border transition-all cursor-pointer",
        active
          ? "border-primary bg-primary/10 text-primary font-semibold"
          : "border-border/70 bg-background/60 text-muted-foreground hover:text-foreground hover:bg-muted/40"
      )}
    >
      <span
        className={cn(
          "size-2 rounded-full",
          (unreadCount ?? 0) > 0 ? "bg-primary" : "bg-muted-foreground/40"
        )}
      />
      <span>
        Chưa đọc{unreadCount !== undefined ? ` (${unreadCount})` : ""}
      </span>
    </button>
  );
}
