"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";
import {
  Bell,
  Check,
  CheckCheck,
  Layers,
  Loader2,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { deckService } from "@/services/deck-service";
import { notificationService } from "@/services/notification-service";
import { toeicService } from "@/services/toeic-service";
import {
  isSafeRelativeUrl,
  NotificationCategoryFilter,
  NotificationItemDto,
  NotificationType,
} from "@/types/notification";

const CATEGORY_TABS: ReadonlyArray<{
  value: NotificationCategoryFilter;
  label: string;
}> = [
  { value: "all", label: "Tất cả" },
  { value: "feedback", label: "Góp ý" },
  { value: "credit", label: "AI Credit" },
  { value: "system", label: "Hệ thống" },
];

const NOTIFICATION_BADGE_META: Record<
  NotificationType,
  { label: string; badgeClass: string }
> = {
  [NotificationType.SystemAnnouncement]: {
    label: "Hệ thống",
    badgeClass: "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20",
  },
  [NotificationType.FeedbackReply]: {
    label: "Phản hồi góp ý",
    badgeClass:
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
  },
  [NotificationType.FeedbackStatusChanged]: {
    label: "Cập nhật góp ý",
    badgeClass:
      "bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/20",
  },
  [NotificationType.CreditAdjusted]: {
    label: "AI Credit",
    badgeClass:
      "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
  },
};

interface NotificationBellPopoverProps {
  userId?: string;
  isLoggedIn: boolean;
}

export function NotificationBellPopover({
  userId,
  isLoggedIn,
}: NotificationBellPopoverProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [bellOpen, setBellOpen] = useState(false);
  const [category, setCategory] = useState<NotificationCategoryFilter>("all");
  const [onlyUnread, setOnlyUnread] = useState(false);

  const { data: unreadData } = useQuery({
    queryKey: ["notifications", "unread-count", userId],
    queryFn: () => notificationService.getUnreadCount(),
    enabled: isLoggedIn,
    staleTime: 30 * 1000,
  });

  const notificationsQuery = useInfiniteQuery({
    queryKey: ["notifications", "popover", userId, category, onlyUnread],
    queryFn: ({ pageParam }) =>
      notificationService.getMyNotifications({
        pageNumber: pageParam,
        pageSize: 10,
        category,
        onlyUnread,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page.pageNumber < lastPage.page.totalPages
        ? lastPage.page.pageNumber + 1
        : undefined,
    enabled: isLoggedIn && bellOpen,
    placeholderData: keepPreviousData,
    staleTime: 15 * 1000,
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => notificationService.markAsRead(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể đánh dấu đã đọc.");
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => notificationService.markAllAsRead(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể đánh dấu đã đọc.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => notificationService.deleteMyNotification(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể xóa thông báo.");
    },
  });

  const { data: streakStats } = useQuery({
    queryKey: ["header", "srs-streak", userId],
    queryFn: () => deckService.getStudyStreakStats(),
    enabled: isLoggedIn,
    staleTime: 60 * 1000,
  });

  const { data: wrongSummary } = useQuery({
    queryKey: ["header", "toeic-wrong-summary", userId],
    queryFn: () => toeicService.getWrongAnswerSummary(),
    enabled: isLoggedIn,
    staleTime: 60 * 1000,
  });

  const unreadCount = unreadData?.unreadCount ?? 0;
  const remainingSrsCards = streakStats
    ? Math.max(0, streakStats.dailyGoal - streakStats.todayReviews)
    : 0;
  const wrongQuestionCount = wrongSummary?.totalCount ?? 0;
  const hasStudyReminder =
    isLoggedIn && (remainingSrsCards > 0 || wrongQuestionCount > 0);

  const items =
    notificationsQuery.data?.pages.flatMap((p) => p.page.items) ?? [];

  const handleOpenNotification = (item: NotificationItemDto) => {
    if (!item.isRead) {
      markReadMutation.mutate(item.id);
    }
    setBellOpen(false);
    if (isSafeRelativeUrl(item.actionUrl)) {
      router.push(item.actionUrl);
    }
  };

  const handleListScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (
      notificationsQuery.hasNextPage &&
      !notificationsQuery.isFetchingNextPage &&
      el.scrollHeight - el.scrollTop - el.clientHeight <= 40
    ) {
      void notificationsQuery.fetchNextPage();
    }
  };

  return (
    <Popover open={bellOpen} onOpenChange={setBellOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative rounded-full size-9 text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-all cursor-pointer"
            aria-label={
              unreadCount > 0
                ? `Thông báo (${unreadCount} chưa đọc)`
                : "Thông báo & Nhắc nhở học tập"
            }
          />
        }
      >
        <Bell className="size-4.5" />
        {unreadCount > 0 ? (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-background tabular-nums leading-none">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        ) : (
          hasStudyReminder && (
            <>
              <span className="absolute top-1.5 right-1.5 size-2 bg-emerald-500 rounded-full ring-2 ring-background motion-safe:animate-ping" />
              <span className="absolute top-1.5 right-1.5 size-2 bg-emerald-500 rounded-full ring-2 ring-background" />
            </>
          )
        )}
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="w-[min(calc(100vw-1rem),25rem)] p-0 overflow-hidden outline-none shadow-lg border-border/80"
      >
        {!isLoggedIn ? (
          <div className="p-4 space-y-1.5">
            <div className="text-xs font-bold text-foreground">Thông báo</div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Đăng nhập để nhận phản hồi góp ý, cập nhật AI Credit và nhắc nhở học tập mỗi ngày.
            </p>
          </div>
        ) : (
          <>
            {/* Header gọn */}
            <div className="flex items-center justify-between gap-2 px-3 sm:px-4 pt-3 pb-2">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-foreground">
                  Thông báo
                </span>
                {unreadCount > 0 && (
                  <span className="text-xs font-semibold text-primary tabular-nums">
                    ({unreadCount})
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setOnlyUnread((prev) => !prev)}
                  className={cn(
                    "text-xs font-medium transition-colors cursor-pointer outline-none",
                    onlyUnread
                      ? "text-primary font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Chưa đọc
                </button>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => markAllReadMutation.mutate()}
                    disabled={markAllReadMutation.isPending}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline disabled:opacity-40 cursor-pointer outline-none"
                  >
                    <CheckCheck className="size-3.5" />
                    <span>Đọc tất cả</span>
                  </button>
                )}
              </div>
            </div>

            {/* Underline Category Tabs */}
            <div className="flex items-center gap-3 sm:gap-4 px-3 sm:px-4 border-b border-border/60 overflow-x-auto">
              {CATEGORY_TABS.map((tab) => {
                const isActive = category === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setCategory(tab.value)}
                    className={cn(
                      "py-2 text-xs font-medium border-b-2 -mb-px transition-colors cursor-pointer outline-none whitespace-nowrap",
                      isActive
                        ? "border-primary text-primary font-semibold"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Danh sách thông báo có overflow cuộn + lazy load */}
            <div
              onScroll={handleListScroll}
              className="max-h-[min(52dvh,20rem)] overflow-y-auto divide-y divide-border/50"
            >
              {notificationsQuery.isLoading ? (
                <div className="py-8 text-xs text-muted-foreground text-center">
                  Đang tải thông báo...
                </div>
              ) : notificationsQuery.isError ? (
                <div className="py-8 text-xs text-center space-y-2">
                  <p className="text-destructive">Không thể tải thông báo.</p>
                  <button
                    type="button"
                    onClick={() => void notificationsQuery.refetch()}
                    className="text-primary font-semibold hover:underline cursor-pointer"
                  >
                    Thử lại
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="py-8 px-4 text-xs text-muted-foreground text-center">
                  {onlyUnread
                    ? "Bạn đã đọc hết thông báo."
                    : "Chưa có thông báo nào."}
                </div>
              ) : (
                items.map((item) => {
                  const badgeMeta = NOTIFICATION_BADGE_META[item.type];
                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "relative group border-l-2 px-3.5 sm:px-4 py-3 hover:bg-muted/45 transition-colors flex items-start justify-between gap-2",
                        !item.isRead
                          ? "border-l-primary bg-primary/[0.04]"
                          : "border-l-transparent"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => handleOpenNotification(item)}
                        className="flex-1 min-w-0 text-left space-y-1 cursor-pointer outline-none"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                            <span
                              className={cn(
                                "inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold leading-none shrink-0",
                                badgeMeta.badgeClass
                              )}
                            >
                              {badgeMeta.label}
                            </span>
                            {item.type ===
                              NotificationType.SystemAnnouncement && (
                              <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                                • {item.isBroadcast ? "Toàn hệ thống" : "Cá nhân"}
                              </span>
                            )}
                          </div>

                          <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground tabular-nums shrink-0 transition-opacity sm:group-hover:opacity-0 sm:group-focus-within:opacity-0">
                            {!item.isRead && (
                              <span
                                aria-label="Chưa đọc"
                                className="size-2 rounded-full bg-primary shrink-0"
                              />
                            )}
                            <span>
                              {formatDistanceToNow(new Date(item.createdAt), {
                                addSuffix: true,
                                locale: vi,
                              })}
                            </span>
                          </span>
                        </div>

                        <div
                          className={cn(
                            "text-[13px] leading-snug line-clamp-1",
                            !item.isRead
                              ? "font-semibold text-foreground"
                              : "font-medium text-foreground/85"
                          )}
                        >
                          {item.title}
                        </div>

                        <p
                          className={cn(
                            "text-xs line-clamp-2 break-words leading-relaxed",
                            !item.isRead
                              ? "text-foreground/75"
                              : "text-muted-foreground"
                          )}
                        >
                          {item.content}
                        </p>
                      </button>

                      {/* Nút thao tác: hiện inline trên mobile, swap vào góc phải trên desktop khi hover/focus */}
                      <div className="flex items-center gap-0.5 shrink-0 sm:absolute sm:right-3 sm:top-2.5 sm:opacity-0 sm:pointer-events-none sm:group-hover:opacity-100 sm:group-hover:pointer-events-auto sm:group-focus-within:opacity-100 sm:group-focus-within:pointer-events-auto transition-opacity">
                        {!item.isRead && (
                          <button
                            type="button"
                            onClick={() => markReadMutation.mutate(item.id)}
                            disabled={markReadMutation.isPending}
                            title="Đánh dấu đã đọc"
                            aria-label="Đánh dấu đã đọc"
                            className="size-7 sm:size-6 rounded-md flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                          >
                            <Check className="size-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteMutation.mutate(item.id)}
                          disabled={deleteMutation.isPending}
                          title="Xóa thông báo"
                          aria-label="Xóa thông báo"
                          className="size-7 sm:size-6 rounded-md flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}

              {notificationsQuery.isFetchingNextPage && (
                <div className="py-2 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                  <Loader2 className="size-3 animate-spin" />
                  Đang tải thêm...
                </div>
              )}

              {notificationsQuery.hasNextPage &&
                !notificationsQuery.isFetchingNextPage && (
                  <button
                    type="button"
                    onClick={() => void notificationsQuery.fetchNextPage()}
                    className="w-full py-2 text-xs font-medium text-primary hover:bg-muted/40 transition-colors cursor-pointer"
                  >
                    Xem thêm thông báo cũ hơn
                  </button>
                )}
            </div>

            {/* Nhắc nhở học tập gọn 1 dòng ở chân popover (chỉ hiện khi còn việc cần ôn) */}
            {hasStudyReminder && (
              <div className="px-3 sm:px-4 py-2.5 border-t border-border/60 bg-muted/20 flex flex-wrap items-center gap-x-4 gap-y-1.5">
                {remainingSrsCards > 0 && (
                  <Link
                    href="/decks/study"
                    onClick={() => setBellOpen(false)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground hover:text-primary transition-colors"
                  >
                    <Layers className="size-3.5 text-amber-500 shrink-0" />
                    <span className="tabular-nums">
                      Còn {remainingSrsCards} thẻ SRS
                    </span>
                  </Link>
                )}
                {wrongQuestionCount > 0 && (
                  <Link
                    href="/toeic/wrong-answers"
                    onClick={() => setBellOpen(false)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground hover:text-primary transition-colors"
                  >
                    <TriangleAlert className="size-3.5 text-rose-500 shrink-0" />
                    <span className="tabular-nums">
                      {wrongQuestionCount} câu sai cần ôn
                    </span>
                  </Link>
                )}
              </div>
            )}
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
