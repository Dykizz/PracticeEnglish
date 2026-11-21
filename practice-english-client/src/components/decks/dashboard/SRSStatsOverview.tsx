"use client";

import {
  Clock,
  PlusCircle,
  RotateCw,
  CheckCircle2,
  Target,
  ArrowRight,
  HelpCircle,
  Pencil,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SRSStats } from "@/types/srs";

interface SRSStatsOverviewProps {
  stats: SRSStats;
  isLoading?: boolean;
  onSelectFilter?: (filter: "due" | "new" | "learning" | "mastered") => void;
  onOpenDailyGoal?: () => void;
}

export function SRSStatsOverview({
  stats,
  isLoading = false,
  onSelectFilter,
  onOpenDailyGoal,
}: SRSStatsOverviewProps) {
  const dailyGoal = stats.dailyGoal && stats.dailyGoal > 0 ? stats.dailyGoal : 20;
  const todayReviews = stats.todayReviews ?? 0;
  const isGoalCompleted = todayReviews >= dailyGoal && todayReviews > 0;
  const goalPercent = Math.min(100, Math.round((todayReviews / dailyGoal) * 100));

  const statCards = [
    {
      filterKey: "due" as const,
      title: "Cần ôn hôm nay",
      value: stats.dueTodayCount,
      desc: "Đã đến hạn củng cố",
      icon: Clock,
      color: "text-rose-500",
      bg: "bg-rose-500/10",
      border: "border-rose-500/25",
    },
    {
      filterKey: "new" as const,
      title: "Từ vựng mới",
      value: stats.newCount,
      desc: "Chưa bắt đầu học",
      icon: PlusCircle,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/25",
    },
    {
      filterKey: "learning" as const,
      title: "Đang củng cố",
      value: stats.learningCount,
      desc: "Khoảng cách < 21 ngày",
      icon: RotateCw,
      color: "text-sky-500",
      bg: "bg-sky-500/10",
      border: "border-sky-500/25",
    },
    {
      filterKey: "mastered" as const,
      title: "Đã thuộc",
      value: stats.masteredCount,
      desc: "Khoảng cách >= 21 ngày",
      icon: CheckCircle2,
      color: "text-violet-500",
      bg: "bg-violet-500/10",
      border: "border-violet-500/25",
    },
  ];

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div>
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
            Trạng thái ghi nhớ từ vựng
          </h3>
          <p className="hidden sm:block text-xs text-muted-foreground mt-0.5">
            Thống kê tiến trình ôn tập ngắt quãng SM-2 của bạn
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
          {/* Mục tiêu học mỗi ngày (Nhỏ gọn, đơn giản cạnh Tỷ lệ nhớ) */}
          <div className="flex items-center gap-2.5 sm:gap-3 bg-card border border-border/70 shadow-2xs px-3 py-2 sm:px-3.5 rounded-2xl min-w-0">
            <Target className="size-4 text-primary shrink-0 hidden sm:block" />
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center justify-between gap-1.5 text-xs">
                <div className="flex items-center gap-1 text-muted-foreground font-medium truncate">
                  <span>Mục tiêu:</span>
                  {onOpenDailyGoal && (
                    <button
                      type="button"
                      onClick={onOpenDailyGoal}
                      className="text-muted-foreground/70 hover:text-primary transition-colors cursor-pointer p-0.5 rounded-full hover:bg-muted shrink-0"
                      title="Thay đổi mục tiêu học mỗi ngày"
                    >
                      <Pencil className="size-3" />
                    </button>
                  )}
                </div>
                {isLoading ? (
                  <Skeleton className="h-4 w-12 rounded shrink-0" />
                ) : (
                  <span className={cn("font-extrabold font-mono whitespace-nowrap shrink-0", isGoalCompleted ? "text-emerald-500" : "text-foreground")}>
                    {todayReviews}/{dailyGoal}
                  </span>
                )}
              </div>
              <Progress
                value={isLoading ? 0 : goalPercent}
                className="h-1.5 w-full sm:w-28 md:w-32 bg-muted"
              />
            </div>
          </div>

          {/* Tỷ lệ nhớ thực tế */}
          <TooltipProvider delay={100}>
            <div className="flex items-center gap-2.5 sm:gap-3 bg-card border border-border/70 shadow-2xs px-3 py-2 sm:px-3.5 rounded-2xl min-w-0">
              <Target className="size-4 text-teal-500 shrink-0 hidden sm:block" />
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1.5 text-xs">
                  <div className="flex items-center gap-1 text-muted-foreground font-medium truncate">
                    <span>Tỷ lệ nhớ:</span>
                    <Tooltip>
                      <TooltipTrigger className="text-muted-foreground/70 hover:text-foreground transition-colors cursor-help inline-flex items-center p-0.5 rounded-full hover:bg-muted shrink-0">
                        <HelpCircle className="size-3.5" />
                      </TooltipTrigger>
                      <TooltipContent
                        side="bottom"
                        align="end"
                        className="flex-col items-start gap-1.5 p-3 max-w-[280px] rounded-xl bg-popover text-popover-foreground border shadow-lg text-left"
                      >
                        <p className="font-bold text-foreground flex items-center gap-1.5">
                          🎯 Tỷ lệ nhớ (Recall Rate)
                        </p>
                        <p className="text-muted-foreground text-[11px] leading-relaxed">
                          Đo lường xác suất bạn nhớ được từ vựng khi đến hạn ôn tập:
                        </p>
                        <div className="w-full bg-muted/80 px-2 py-1.5 rounded-md font-mono text-[10px] text-center font-semibold text-foreground">
                          (Lượt ôn - Số lần quên) / Lượt ôn
                        </div>
                        <p className="text-[11px] text-teal-600 dark:text-teal-400 font-medium">
                          💡 Mức tối ưu của thuật toán SRS là 85% - 90%.
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </div>

                  {isLoading ? (
                    <Skeleton className="h-4 w-10 rounded shrink-0" />
                  ) : stats.totalReviews === 0 ? (
                    <span className="font-extrabold text-muted-foreground shrink-0" title="Chưa có lượt ôn tập nào">
                      --%
                    </span>
                  ) : (
                    <span className="font-extrabold text-foreground shrink-0">{stats.retentionRate}%</span>
                  )}
                </div>
                <Progress
                  value={isLoading ? 0 : stats.totalReviews === 0 ? 0 : stats.retentionRate}
                  className="h-1.5 w-full sm:w-28 md:w-32 bg-muted"
                />
              </div>
            </div>
          </TooltipProvider>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              onClick={() => onSelectFilter?.(card.filterKey)}
              className={cn(
                "group p-3.5 sm:p-5 rounded-2xl border bg-card/70 select-none",
                card.border,
                onSelectFilter
                  ? "hover:bg-card hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                  : "hover:bg-card/90 transition-colors"
              )}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5 sm:mb-2">
                <span className="text-xs font-semibold text-muted-foreground line-clamp-1 group-hover:text-foreground transition-colors">
                  {card.title}
                </span>
                <div className={cn("p-1.5 sm:p-2 rounded-lg sm:rounded-xl shrink-0", card.bg)}>
                  <Icon className={cn("size-3.5 sm:size-4", card.color)} />
                </div>
              </div>

              <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground min-h-[32px] sm:min-h-[36px] flex items-center">
                {isLoading ? (
                  <Skeleton className="h-7 w-16 rounded-md" />
                ) : (
                  card.value
                )}
              </div>

              <div className="hidden sm:flex items-center justify-between gap-1 text-[11px] text-muted-foreground font-medium mt-1">
                <span>{card.desc}</span>
                {onSelectFilter && (
                  <ArrowRight className="size-3 opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
