"use client";

import Link from "next/link";
import { Trophy, ArrowRight, RotateCcw, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SessionSummaryResult } from "@/types/srs";

interface SessionSummaryViewProps {
  summary: SessionSummaryResult;
  onRestart: () => void;
  deckTitle?: string;
  backHref?: string;
}

export function SessionSummaryView({
  summary,
  onRestart,
  deckTitle,
  backHref,
}: SessionSummaryViewProps) {
  const totalReviews = summary.cardsReviewed || 0;
  const goodRatio = totalReviews > 0
    ? Math.max(0, Math.round(((totalReviews - summary.againCount) / totalReviews) * 100))
    : 100;

  return (
    <div className="relative overflow-hidden max-w-xl mx-auto p-6 sm:p-10 rounded-3xl border border-primary/20 bg-card shadow-xl text-center space-y-6">
      {/* Hiệu ứng ánh sáng nền mờ */}
      <div className="absolute -top-12 -right-12 size-40 rounded-full bg-primary/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 size-40 rounded-full bg-amber-400/15 blur-2xl pointer-events-none" />

      {/* Biểu tượng cúp vinh danh */}
      <div className="relative inline-flex items-center justify-center size-20 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-primary text-white shadow-lg mx-auto">
        <Trophy className="size-10" />
      </div>

      <div className="space-y-2 relative z-10">
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground font-heading">
          Hoàn Thành Phiên Học!
        </h2>
        <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
          Bạn vừa củng cố trí nhớ cho {summary.cardsReviewed} từ vựng. Thuật toán SM-2 đã tự động sắp xếp chu kỳ lặp lại tối ưu cho bạn.
        </p>
      </div>

      {/* Lưới thông số tổng kết */}
      <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-muted/40 border border-border/70 relative z-10">
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
            Từ đã ôn
          </span>
          <div className="text-2xl sm:text-3xl font-black text-foreground">
            {summary.cardsReviewed}
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
            Tỷ lệ nhớ
          </span>
          <div className="text-2xl sm:text-3xl font-black text-teal-500">
            {goodRatio}%
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
            Kinh nghiệm
          </span>
          <div className="text-2xl sm:text-3xl font-black text-amber-500 flex items-center justify-center gap-1">
            <Flame className="size-5 fill-amber-500" />
            <span>+{summary.xpEarned}</span>
          </div>
        </div>
      </div>

      {/* Chi tiết phân loại đánh giá */}
      <ul className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-muted-foreground list-none p-0 m-0">
        {summary.easyCount === 0 && summary.hardCount === 0 ? (
          <>
            <li className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/20">
              {summary.goodCount} Đã nhớ
            </li>
            <li className="px-3 py-1 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold border border-rose-500/20">
              {summary.againCount} Chưa nhớ
            </li>
          </>
        ) : (
          <>
            <li className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              {summary.easyCount} Dễ
            </li>
            <li className="px-2.5 py-1 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
              {summary.goodCount} Tốt
            </li>
            <li className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              {summary.hardCount} Khó
            </li>
            <li className="px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
              {summary.againCount} Quên
            </li>
          </>
        )}
      </ul>

      <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center relative z-10">
        <Button
          variant="outline"
          onClick={onRestart}
          className="gap-2 font-semibold rounded-xl h-11 border-border/80"
        >
          <RotateCcw className="size-4" />
          <span>Ôn tập thêm phiên nữa</span>
        </Button>

        <Button
          render={<Link href={backHref || "/decks"} />}
          className="gap-2 font-bold shadow-md rounded-xl h-11 cursor-pointer"
        >
          <span>{deckTitle ? `Về bộ thẻ ${deckTitle}` : "Về Dashboard bộ thẻ"}</span>
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
