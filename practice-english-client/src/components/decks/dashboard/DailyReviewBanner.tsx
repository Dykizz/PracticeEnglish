"use client";

import Link from "next/link";
import { Sparkles, Flame, ArrowRight, BookOpenCheck, Clock, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SRSStats } from "@/types/srs";

interface DailyReviewBannerProps {
  stats: SRSStats;
  isLoading?: boolean;
}

export function DailyReviewBanner({
  stats,
  isLoading = false,
}: DailyReviewBannerProps) {
  const hasDueCards = stats.dueTodayCount > 0;

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-primary/15 border border-primary/20 p-6 sm:p-8 shadow-sm">
      {/* Hiệu ứng ánh sáng nền mờ */}
      <div className="absolute -top-12 -right-12 size-48 rounded-full bg-primary/20 blur-2xl pointer-events-none" />
      <div className="absolute -bottom-10 right-1/3 size-36 rounded-full bg-amber-400/15 blur-xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary font-bold text-xs">
            <Sparkles className="size-3.5 text-primary" />
            <span>Lộ trình ôn tập khoa học SM-2</span>
          </div>

          {isLoading ? (
            <div className="space-y-2 py-1">
              <Skeleton className="h-8 w-80 max-w-full rounded-lg" />
              <Skeleton className="h-4 w-96 max-w-full rounded-md" />
            </div>
          ) : (
            <>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground leading-tight">
                {hasDueCards ? (
                  <>
                    Hôm nay bạn có{" "}
                    <span className="text-primary underline decoration-primary/40 underline-offset-4">
                      {stats.dueTodayCount} từ vựng
                    </span>{" "}
                    đến kỳ ôn tập!
                  </>
                ) : (
                  "Tuyệt vời! Bạn đã hoàn thành tất cả từ vựng cần ôn hôm nay."
                )}
              </h2>

              <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                {hasDueCards
                  ? "Ôn tập ngay bây giờ để ngăn chặn đường cong quên lãng (Forgetting Curve) và củng cố trí nhớ dài hạn."
                  : "Bộ não của bạn đã sẵn sàng nạp thêm kiến thức mới hoặc ôn tập tự do trước hạn để tăng độ nhuần nhuyễn."}
              </p>
            </>
          )}

          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs sm:text-sm">
            <div className="flex items-center gap-2 font-medium text-amber-500">
              <div className="flex items-center justify-center size-6 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <Flame className="size-3.5 fill-amber-500 text-amber-500 animate-pulse" />
              </div>
              <span>
                Chuỗi học:{" "}
                {isLoading ? (
                  <Skeleton className="inline-block h-4 w-16 rounded align-middle ml-1" />
                ) : (
                  <strong className="text-foreground">{stats.streakDays} ngày liên tục</strong>
                )}
              </span>
            </div>

            <div className="flex items-center gap-2 font-medium text-muted-foreground">
              <div className="flex items-center justify-center size-6 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-500">
                <Clock className="size-3.5" />
              </div>
              <span>Ước tính: ~5 phút/phiên</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col gap-3 shrink-0">
          {hasDueCards ? (
            <div className="flex items-center gap-1.5">
              <Button
                render={<Link href="/decks/study" />}
                size="lg"
                className="font-bold gap-2 shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all text-sm sm:text-base px-6 h-12 rounded-xl"
              >
                <BookOpenCheck className="size-5" />
                <span>Bắt đầu ôn tập ({stats.dueTodayCount} từ đến hạn)</span>
                <ArrowRight className="size-4 ml-1" />
              </Button>
              <TooltipProvider delay={100}>
                <Tooltip>
                  <TooltipTrigger
                    type="button"
                    className="p-1.5 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted/60 transition-colors cursor-pointer"
                    aria-label="Giải thích hàng đợi ôn tập"
                  >
                    <HelpCircle className="size-4 text-muted-foreground/80" />
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs text-xs p-2.5 leading-relaxed">
                    Tự động tổng hợp tất cả các từ vựng đã đến hạn ôn tập (theo thuật toán SM-2) từ mọi bộ thẻ để củng cố trí nhớ hàng ngày.
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          ) : (
            <div className="flex flex-col items-center sm:items-start md:items-end gap-2">
              <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                <Sparkles className="size-4 text-emerald-500" />
                <span>Đã hoàn thành ôn tập!</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                render={<Link href="/decks" />}
                className="text-xs font-semibold rounded-lg gap-1.5"
              >
                <BookOpenCheck className="size-3.5" />
                <span>Khám phá thêm bộ thẻ</span>
              </Button>
            </div>
          )}

          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground font-medium">
            <span className={hasDueCards ? "text-rose-500 font-semibold" : "text-emerald-500 font-semibold"}>
              {stats.dueTodayCount} đến hạn
            </span>
            <span>•</span>
            <span className="text-emerald-500 font-semibold">{stats.newCount} từ mới</span>
          </div>
        </div>
      </div>
    </section>
  );
}
