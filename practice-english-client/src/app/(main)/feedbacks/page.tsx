"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { MessageSquarePlus, MessageSquareText, RefreshCw } from "lucide-react";
import { GuestAuthRequiredCard } from "@/components/common/GuestAuthRequiredCard";
import { PaginationControl } from "@/components/common/PaginationControl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { feedbackService } from "@/services/feedback-service";
import { useAuthStore } from "@/store/use-auth-store";
import { useFeedbackModalStore } from "@/store/use-feedback-modal-store";
import { useNotificationUiStore } from "@/store/use-notification-ui-store";
import {
  FEEDBACK_CATEGORY_LABELS,
  FEEDBACK_STATUS_BADGE_CLASSES,
  FEEDBACK_STATUS_LABELS,
  FeedbackStatus,
  FeedbackSummaryCountsDto,
  parseFeedbackContent,
} from "@/types/feedback";
import {
  markFeedbackReadInUserCache,
  UserFeedbackDetailPanel,
  UserFeedbackThreadDialog,
} from "./components/UserFeedbackThreadDialog";

const STATUS_TABS: ReadonlyArray<{
  value: FeedbackStatus | "all";
  label: string;
  countKey: keyof FeedbackSummaryCountsDto;
}> = [
  { value: "all", label: "Tất cả", countKey: "total" },
  {
    value: FeedbackStatus.New,
    label: FEEDBACK_STATUS_LABELS[FeedbackStatus.New],
    countKey: "newCount",
  },
  {
    value: FeedbackStatus.InProgress,
    label: FEEDBACK_STATUS_LABELS[FeedbackStatus.InProgress],
    countKey: "inProgressCount",
  },
  {
    value: FeedbackStatus.Resolved,
    label: FEEDBACK_STATUS_LABELS[FeedbackStatus.Resolved],
    countKey: "resolvedCount",
  },
  {
    value: FeedbackStatus.Closed,
    label: FEEDBACK_STATUS_LABELS[FeedbackStatus.Closed],
    countKey: "closedCount",
  },
];

export default function MyFeedbacksPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-5 max-w-6xl mx-auto pb-16">
          <Skeleton className="h-16 w-full rounded-2xl" />
          <Skeleton className="h-[380px] w-full rounded-2xl" />
        </div>
      }
    >
      <MyFeedbacksContent />
    </Suspense>
  );
}

function MyFeedbacksContent() {
  const searchParams = useSearchParams();
  const queryId = searchParams.get("id");
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthLoading = useAuthStore((s) => s.isLoading);
  const openFeedbackModal = useFeedbackModalStore((s) => s.openFeedbackModal);

  const [statusFilter, setStatusFilter] = useState<FeedbackStatus | "all">("all");
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [manualSelection, setManualSelection] = useState<{
    queryId: string | null;
    id: string | null;
  } | null>(null);
  const [dismissedDeepLinkId, setDismissedDeepLinkId] = useState<string | null>(
    null
  );
  const [mobileModalId, setMobileModalId] = useState<string | null>(null);

  const listQuery = useQuery({
    queryKey: ["feedbacks", "mine", "list", pageNumber, statusFilter, onlyUnread],
    queryFn: () =>
      feedbackService.getMyFeedbacks({
        pageNumber,
        pageSize: 10,
        status: statusFilter === "all" ? undefined : statusFilter,
        onlyUnread,
      }),
    enabled: !isAuthLoading && isAuthenticated,
    placeholderData: keepPreviousData,
    refetchOnMount: "always",
  });

  const items = listQuery.data?.page.items ?? [];
  const page = listQuery.data?.page;
  const summary = listQuery.data?.summary;

  // Chỉ chọn khi người dùng chủ động click hoặc đi từ deep-link ?id=... (không auto-select mục đầu)
  const requestedId =
    manualSelection && manualSelection.queryId === queryId
      ? manualSelection.id
      : queryId;
  const effectiveSelectedId =
    requestedId &&
    (requestedId === queryId || items.some((item) => item.id === requestedId))
      ? requestedId
      : null;

  const detailQuery = useQuery({
    queryKey: ["feedbacks", "mine", "detail", effectiveSelectedId],
    queryFn: async () => {
      const data = await feedbackService.getMyFeedbackDetail(effectiveSelectedId!);
      markFeedbackReadInUserCache(queryClient, effectiveSelectedId!);
      return data;
    },
    enabled: !isAuthLoading && isAuthenticated && Boolean(effectiveSelectedId),
  });

  useEffect(() => {
    const isDesktop =
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 1024px)").matches;
    const isMobileDeepLink =
      Boolean(queryId) &&
      effectiveSelectedId === queryId &&
      dismissedDeepLinkId !== queryId;

    const currentlyViewingId =
      mobileModalId || (isDesktop ? effectiveSelectedId : isMobileDeepLink ? effectiveSelectedId : null);

    useNotificationUiStore.getState().setActiveFeedbackId(currentlyViewingId);
    return () => {
      useNotificationUiStore.getState().setActiveFeedbackId(null);
    };
  }, [effectiveSelectedId, mobileModalId, queryId, dismissedDeepLinkId]);

  if (!isAuthLoading && !isAuthenticated) {
    return (
      <GuestAuthRequiredCard
        title="Đăng nhập để xem Góp ý của tôi"
        description="Theo dõi trạng thái xử lý và trao đổi với Quản trị viên cho các góp ý hoặc báo lỗi bạn đã gửi."
      />
    );
  }

  const handleSelectItem = (id: string) => {
    setManualSelection({ queryId, id });
    if (
      typeof window !== "undefined" &&
      !window.matchMedia("(min-width: 1024px)").matches
    ) {
      setMobileModalId(id);
    }
  };

  const isDetailSynced = Boolean(
    effectiveSelectedId && detailQuery.data?.id === effectiveSelectedId
  );
  const isRefreshing = listQuery.isFetching || detailQuery.isFetching;

  const handleRefresh = () => {
    void listQuery.refetch();
    if (effectiveSelectedId) {
      void detailQuery.refetch();
    }
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/70 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <MessageSquareText className="size-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Góp ý của tôi
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Theo dõi tiến độ xử lý và trao đổi qua lại với Quản trị viên.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button
            type="button"
            variant="outline"
            onClick={handleRefresh}
            disabled={isRefreshing}
            title="Tải lại danh sách và trao đổi mới nhất"
            className="rounded-xl gap-2 font-medium cursor-pointer h-10 px-3.5"
          >
            <RefreshCw className={cn("size-4", isRefreshing && "animate-spin")} />
            <span>Làm mới</span>
          </Button>

          <Button
            type="button"
            onClick={() => openFeedbackModal()}
            className="flex-1 sm:flex-initial rounded-xl gap-2 font-semibold cursor-pointer h-10 px-4"
          >
            <MessageSquarePlus className="size-4" />
            <span>Gửi góp ý mới</span>
          </Button>
        </div>
      </div>

      {/* Bộ lọc trạng thái luôn hiển thị đủ số lượng ở mọi tab + nút lọc Chưa đọc */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="inline-flex flex-wrap rounded-xl bg-muted/60 p-1 border border-border/60 gap-1 w-full sm:w-auto">
          {STATUS_TABS.map((tab) => {
            const isActive = statusFilter === tab.value;
            const count = summary ? summary[tab.countKey] : undefined;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.value);
                  setPageNumber(1);
                }}
                className={cn(
                  "px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all cursor-pointer whitespace-nowrap",
                  isActive
                    ? "bg-background text-foreground font-semibold shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.label}
                {count !== undefined && (
                  <span className="ml-1.5 text-xs opacity-75 tabular-nums">
                    ({count})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            setOnlyUnread((prev) => !prev);
            setPageNumber(1);
          }}
          className={cn(
            "inline-flex items-center gap-2 h-9 px-3.5 rounded-xl text-xs sm:text-sm font-medium border transition-all cursor-pointer",
            onlyUnread
              ? "border-primary bg-primary/10 text-primary font-semibold"
              : "border-border/70 bg-card text-muted-foreground hover:text-foreground hover:bg-muted/40"
          )}
        >
          <span
            className={cn(
              "size-2 rounded-full",
              (summary?.unreadCount ?? 0) > 0
                ? "bg-primary"
                : "bg-muted-foreground/40"
            )}
          />
          <span>
            Chưa đọc
            {summary ? ` (${summary.unreadCount})` : ""}
          </span>
        </button>
      </div>

      {listQuery.isLoading || isAuthLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-5 xl:col-span-4 space-y-2.5">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 w-full rounded-2xl" />
            ))}
          </div>
          <div className="hidden lg:block lg:col-span-7 xl:col-span-8">
            <Skeleton className="h-[380px] w-full rounded-2xl" />
          </div>
        </div>
      ) : listQuery.isError ? (
        <Card className="rounded-2xl p-8 text-center space-y-3">
          <p className="text-sm text-destructive">
            Không thể tải danh sách góp ý của bạn.
          </p>
          <div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => listQuery.refetch()}
              className="rounded-xl cursor-pointer"
            >
              Thử lại
            </Button>
          </div>
        </Card>
      ) : items.length === 0 ? (
        <div className="text-center py-20 space-y-4 border border-dashed border-border/70 rounded-3xl bg-muted/10 p-8">
          <div className="mx-auto size-12 rounded-2xl bg-muted/60 flex items-center justify-center text-muted-foreground">
            <MessageSquareText className="size-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-foreground">
              {onlyUnread
                ? "Bạn đã đọc hết tất cả phản hồi"
                : statusFilter !== "all"
                  ? "Không có góp ý ở trạng thái này"
                  : "Bạn chưa gửi góp ý nào"}
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
              {onlyUnread || statusFilter !== "all"
                ? "Thử bỏ bộ lọc hoặc chuyển sang trạng thái khác."
                : "Khi bạn báo lỗi câu hỏi hoặc gửi ý kiến đóng góp, danh sách sẽ hiển thị tại đây."}
            </p>
          </div>
          <div className="pt-1">
            {onlyUnread || statusFilter !== "all" ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setStatusFilter("all");
                  setOnlyUnread(false);
                  setPageNumber(1);
                }}
                className="rounded-xl cursor-pointer"
              >
                Xem tất cả
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                onClick={() => openFeedbackModal()}
                className="rounded-xl cursor-pointer"
              >
                Gửi góp ý đầu tiên
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Nếu đi từ thông báo (?id=...) trên Mobile, hiển thị ngay chi tiết góp ý phía trên */}
          {queryId &&
            effectiveSelectedId === queryId &&
            dismissedDeepLinkId !== queryId && (
              <div className="lg:hidden space-y-2">
                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => setDismissedDeepLinkId(queryId)}
                    className="text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    Ẩn chi tiết góp ý
                  </button>
                </div>
                <UserFeedbackDetailPanel
                  feedbackId={effectiveSelectedId}
                  detail={isDetailSynced ? detailQuery.data : undefined}
                  isLoading={detailQuery.isLoading || !isDetailSynced}
                  isError={detailQuery.isError}
                  onRetry={() => detailQuery.refetch()}
                />
              </div>
            )}

          {/* Cột Trái (Main): Danh sách gọn nhẹ */}
          <div className="lg:col-span-5 xl:col-span-4 space-y-3 min-w-0">
            <div className="rounded-2xl border border-border/75 bg-card overflow-hidden divide-y divide-border/60 shadow-2xs">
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
                        ? "lg:bg-primary/6 lg:border-l-primary border-l-transparent hover:bg-muted/35"
                        : "border-l-transparent hover:bg-muted/35"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground truncate">
                        {item.isUnread && (
                          <span
                            title="Có phản hồi mới chưa đọc"
                            className="size-2 rounded-full bg-primary shrink-0"
                          />
                        )}
                        <span className="truncate">
                          {FEEDBACK_CATEGORY_LABELS[item.category]}
                        </span>
                      </span>
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px] px-1.5 py-0 shrink-0",
                          FEEDBACK_STATUS_BADGE_CLASSES[item.status]
                        )}
                      >
                        {FEEDBACK_STATUS_LABELS[item.status]}
                      </Badge>
                    </div>

                    {parsed.context && (
                      <div className="text-[11px] font-semibold text-primary truncate">
                        {parsed.context}
                      </div>
                    )}

                    <p
                      className={cn(
                        "text-sm text-foreground line-clamp-2 break-words leading-snug",
                        item.isUnread && "font-semibold"
                      )}
                    >
                      {parsed.body}
                    </p>

                    <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground pt-0.5">
                      <span className="truncate">
                        {item.attachmentUrls.length > 0 &&
                          `${item.attachmentUrls.length} ảnh`}
                        {item.attachmentUrls.length > 0 &&
                          item.messageCount > 0 &&
                          " • "}
                        {item.messageCount > 0
                          ? `${item.messageCount} trao đổi`
                          : item.attachmentUrls.length === 0
                            ? "Chưa có trao đổi"
                            : ""}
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

            {page && (
              <PaginationControl
                pageNumber={page.pageNumber}
                totalPages={page.totalPages}
                totalItems={page.totalItems}
                itemName="góp ý"
                onPageChange={setPageNumber}
              />
            )}
          </div>

          {/* Cột Phải (Sub): Chi tiết & Hội thoại 2 chiều cố định trên Desktop */}
          <div className="hidden lg:block lg:col-span-7 xl:col-span-8 lg:sticky lg:top-20 min-w-0">
            <UserFeedbackDetailPanel
              feedbackId={effectiveSelectedId}
              detail={isDetailSynced ? detailQuery.data : undefined}
              isLoading={
                Boolean(effectiveSelectedId) &&
                (detailQuery.isLoading || !isDetailSynced)
              }
              isError={detailQuery.isError}
              onRetry={() => detailQuery.refetch()}
            />
          </div>
        </div>
      )}

      {/* Modal chi tiết dành cho màn hình Mobile (< lg) */}
      <UserFeedbackThreadDialog
        open={Boolean(mobileModalId && effectiveSelectedId)}
        onOpenChange={(open) => {
          if (!open) setMobileModalId(null);
        }}
        feedbackId={effectiveSelectedId}
        detail={isDetailSynced ? detailQuery.data : undefined}
        isLoading={detailQuery.isLoading || !isDetailSynced}
        isError={detailQuery.isError}
        onRetry={() => detailQuery.refetch()}
      />
    </div>
  );
}
