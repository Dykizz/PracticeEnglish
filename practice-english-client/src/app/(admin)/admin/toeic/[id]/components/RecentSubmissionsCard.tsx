"use client";

import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { PagedResult } from "@/types/api";
import { ToeicExamMode } from "@/types/toeic";
import { ToeicRecentSubmissionDto } from "@/types/toeic-dto";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatDate } from "@/lib/utils";
import { formatPartsLabel } from "@/app/(main)/toeic/lr/utils/toeic-session-utils";

interface RecentSubmissionsCardProps {
  data?: PagedResult<ToeicRecentSubmissionDto>;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onPageChange: (updater: (prev: number) => number) => void;
}

export function RecentSubmissionsCard({
  data,
  isLoading,
  isError,
  onRetry,
  onPageChange,
}: RecentSubmissionsCardProps) {
  return (
    <section className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-foreground">
            Lượt nộp bài gần đây
          </h2>
          <p className="text-xs text-muted-foreground">
            Các bài nộp mới nhất của học viên trên đề thi này
          </p>
        </div>
        {data && (
          <span className="text-xs text-muted-foreground tabular-nums">
            Tổng {data.totalItems.toLocaleString()} lượt
          </span>
        )}
      </div>

      {isError ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/[0.05] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-rose-700 dark:text-rose-300 font-medium">
            Không thể tải danh sách lượt nộp bài.
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRetry}
            className="h-8 rounded-lg gap-1.5 cursor-pointer"
          >
            <RotateCcw className="size-3.5" />
            <span>Thử lại</span>
          </Button>
        </div>
      ) : isLoading && !data ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-xl" />
          ))}
        </div>
      ) : !data || data.items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/80 py-8 text-center text-xs text-muted-foreground">
          Chưa có lượt nộp bài nào trong khoảng thời gian này.
        </div>
      ) : (
        <>
          <div className="divide-y divide-border/60 border border-border/70 rounded-xl overflow-hidden">
            {data.items.map((sub) => {
              const isFull = sub.mode === ToeicExamMode.Full;
              const partsLabel = isFull
                ? "Tất cả 7 Part"
                : formatPartsLabel(sub.selectedParts);

              return (
                <div
                  key={sub.id}
                  className="p-3.5 sm:p-4 bg-card hover:bg-muted/30 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        {sub.learnerName}
                      </span>
                      {sub.learnerEmail && (
                        <span className="text-xs text-muted-foreground truncate">
                          ({sub.learnerEmail})
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground tabular-nums">
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-xs font-medium",
                          isFull
                            ? "border-primary/30 bg-primary/10 text-primary"
                            : "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400"
                        )}
                      >
                        {isFull ? "Full Test" : "Luyện tập"}
                      </Badge>
                      <span>{partsLabel}</span>
                      <span>•</span>
                      <span>{sub.durationMinutes} phút</span>
                      <span>•</span>
                      <span>{formatDate(sub.completedAt)}</span>
                    </div>
                  </div>

                  <div className="text-left sm:text-right tabular-nums shrink-0">
                    {isFull && sub.totalScore !== null ? (
                      <>
                        <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                          {sub.totalScore}/990 điểm
                        </p>
                        <p className="text-xs text-muted-foreground">
                          L: {sub.listeningScore} • R: {sub.readingScore} (
                          {sub.accuracyPercentage.toFixed(1)}%)
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm font-bold text-foreground">
                          Chính xác{" "}
                          <span
                            className={cn(
                              sub.accuracyPercentage >= 75
                                ? "text-emerald-600 dark:text-emerald-400"
                                : sub.accuracyPercentage >= 50
                                  ? "text-amber-600 dark:text-amber-400"
                                  : "text-rose-600 dark:text-rose-400"
                            )}
                          >
                            {sub.accuracyPercentage.toFixed(1)}%
                          </span>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Chế độ luyện tập
                        </p>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {data.totalPages > 1 && (
            <div className="flex items-center justify-between gap-2 pt-1 text-xs tabular-nums">
              <span className="text-muted-foreground">
                Trang {data.pageNumber} / {data.totalPages}
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!data.hasPreviousPage}
                  onClick={() => onPageChange((p) => Math.max(1, p - 1))}
                  className="h-8 px-2.5 rounded-lg cursor-pointer"
                >
                  <ChevronLeft className="size-3.5" />
                  <span>Trước</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!data.hasNextPage}
                  onClick={() => onPageChange((p) => p + 1)}
                  className="h-8 px-2.5 rounded-lg cursor-pointer"
                >
                  <span>Sau</span>
                  <ChevronRight className="size-3.5" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
