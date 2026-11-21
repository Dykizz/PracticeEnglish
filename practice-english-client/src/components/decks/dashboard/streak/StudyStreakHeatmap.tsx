"use client";

import { useState, useMemo } from "react";
import { Flame, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { StudyStreakDto } from "@/types/deck";
import { StreakStatsBadges } from "./StreakStatsBadges";
import { StreakHeatmapGrid } from "./StreakHeatmapGrid";
import { MonthlyActivityTimeline } from "./MonthlyActivityTimeline";

interface StudyStreakHeatmapProps {
  streakData: StudyStreakDto;
  wordsLearnedCount?: number;
}

type TimeRange = "year" | "current-year" | "6-months";

const RANGES: { id: TimeRange; label: string; shortLabel: string }[] = [
  { id: "year", label: "1 năm qua (52 tuần)", shortLabel: "52 tuần" },
  { id: "current-year", label: `Năm ${new Date().getFullYear()}`, shortLabel: `${new Date().getFullYear()}` },
  { id: "6-months", label: "6 tháng gần nhất", shortLabel: "6 tháng" },
];

export function StudyStreakHeatmap({
  streakData,
  wordsLearnedCount,
}: StudyStreakHeatmapProps) {
  const [range, setRange] = useState<TimeRange>("year");
  const [showMobileHeatmap, setShowMobileHeatmap] = useState(false);

  const currentYearWeeks = useMemo(() => {
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const diffDays = Math.ceil((now.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(Math.ceil(diffDays / 7) + 1, 10);
  }, []);

  const weeksCount = range === "year" ? 52 : range === "6-months" ? 26 : currentYearWeeks;

  return (
    <section className="p-4 sm:p-6 md:p-7 rounded-2xl sm:rounded-3xl border border-border/80 bg-card shadow-xs space-y-4 sm:space-y-5">
      {/* Tiêu đề & Bộ lọc khoảng thời gian */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <div className="size-7 sm:size-8 rounded-lg sm:rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
              <Flame className="size-4 sm:size-4.5 fill-amber-500 text-amber-500" />
            </div>
            <h2 className="text-base sm:text-xl md:text-2xl font-bold font-heading text-foreground tracking-tight truncate">
              Nhật ký học tập
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowMobileHeatmap((prev) => !prev)}
            className="sm:hidden inline-flex items-center gap-1 text-xs font-semibold text-primary px-2.5 py-1 rounded-lg bg-primary/10 shrink-0 cursor-pointer"
          >
            <span>{showMobileHeatmap ? "Ẩn biểu đồ" : "Xem biểu đồ"}</span>
            <ChevronDown className={cn("size-3.5 transition-transform", showMobileHeatmap && "rotate-180")} />
          </button>
        </div>

        {/* Các tab lọc khoảng thời gian (chỉ hiện trên desktop hoặc khi mở biểu đồ ở mobile) */}
        <div
          className={cn(
            "items-center gap-1 p-1 rounded-xl bg-muted/50 border border-border/60 self-start sm:self-auto overflow-x-auto [scrollbar-width:none] max-w-full",
            showMobileHeatmap ? "inline-flex" : "hidden sm:inline-flex"
          )}
        >
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRange(r.id)}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0",
                range === r.id
                  ? "bg-card text-foreground shadow-xs border border-border/60"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span className="sm:hidden">{r.shortLabel}</span>
              <span className="hidden sm:inline">{r.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 4 Thẻ thống kê nhanh */}
      <StreakStatsBadges streakData={streakData} wordsLearnedCount={wordsLearnedCount} />

      {/* Lưới Heatmap & Dòng thời gian theo tháng */}
      <div
        className={cn(
          "p-3 sm:p-5 rounded-2xl bg-muted/20 border border-border/60 space-y-4",
          showMobileHeatmap ? "block" : "hidden sm:block"
        )}
      >
        <StreakHeatmapGrid
          activityMap={streakData.activityMap}
          weeksCount={weeksCount}
        />

        {/* Thống kê chi tiết theo từng tháng */}
        <MonthlyActivityTimeline activityMap={streakData.activityMap} />
      </div>
    </section>
  );
}
