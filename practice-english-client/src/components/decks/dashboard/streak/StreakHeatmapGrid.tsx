"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  generateStreakHeatmapData,
  DailyActivityPoint,
} from "@/lib/study-streak-helper";

interface StreakHeatmapGridProps {
  activityMap: Record<string, number>;
  weeksCount?: number;
}

const LEVEL_CLASSES: Record<number, string> = {
  0: "bg-muted/60 border-border/40 hover:border-foreground/40",
  1: "bg-emerald-500/25 border-emerald-500/35 hover:bg-emerald-500/40",
  2: "bg-emerald-500/50 border-emerald-500/60 hover:bg-emerald-500/70",
  3: "bg-emerald-500/80 border-emerald-500/90 hover:bg-emerald-500",
  4: "bg-emerald-600 dark:bg-emerald-400 border-emerald-500 hover:brightness-110",
};

const ROW_LABELS: Record<number, string> = {
  0: "T2",
  2: "T4",
  4: "T6",
};

export function StreakHeatmapGrid({
  activityMap,
  weeksCount = 52,
}: StreakHeatmapGridProps) {
  const [hoveredDay, setHoveredDay] = useState<DailyActivityPoint | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const { weeks, monthMap } = useMemo(() => {
    return generateStreakHeatmapData(activityMap, weeksCount);
  }, [activityMap, weeksCount]);

  // Tự động cuộn sang bên phải (ngày gần nhất/hôm nay) trên màn hình nhỏ
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollLeft = scrollContainerRef.current.scrollWidth;
    }
  }, [weeksCount]);

  return (
    <div className="space-y-3">
      {/* Khung cuộn ngang thanh mảnh */}
      <div ref={scrollContainerRef} className="overflow-x-auto pb-2 scroll-smooth">
        <div className="min-w-fit flex flex-col gap-1.5 select-none">
          {/* Header hiển thị nhãn tháng */}
          <div className="flex items-center h-4.5">
            <div className="w-6 shrink-0 mr-1.5" />
            <div className="flex gap-1">
              {weeks.map((week) => {
                const label = monthMap[week.weekIndex];
                return (
                  <div key={week.weekIndex} className="w-3 sm:w-3.5 shrink-0 relative">
                    {label && (
                      <span className="absolute left-0 top-0 whitespace-nowrap text-[11px] font-semibold text-muted-foreground leading-none">
                        {label}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Lưới: Nhãn thứ trong tuần + Cột các tuần */}
          <div className="flex items-start">
            {/* Nhãn các thứ trong tuần (T2, T4, T6) */}
            <div className="flex flex-col gap-1 text-[10px] font-bold text-muted-foreground/80 w-6 mr-1.5 shrink-0 text-right pr-0.5 pt-0.5">
              {[0, 1, 2, 3, 4, 5, 6].map((dayIdx) => (
                <div key={dayIdx} className="h-3 sm:h-3.5 leading-none flex items-center justify-end">
                  {ROW_LABELS[dayIdx] || ""}
                </div>
              ))}
            </div>

            {/* Các cột tuần */}
            <div className="flex gap-1">
              {weeks.map((week) => (
                <div key={week.weekIndex} className="flex flex-col gap-1 shrink-0">
                  {week.days.map((day) => {
                    if (day.isFuture) {
                      return <div key={day.date} className="size-3 sm:size-3.5 opacity-0 pointer-events-none" />;
                    }

                    const tooltipText = day.count > 0
                      ? `${day.dayName}, ${day.formattedDate}: ${day.count} lượt ôn tập`
                      : `${day.dayName}, ${day.formattedDate}: Chưa có lượt ôn tập`;

                    return (
                      <div
                        key={day.date}
                        title={tooltipText}
                        onMouseEnter={() => setHoveredDay(day)}
                        onMouseLeave={() => setHoveredDay(null)}
                        className={cn(
                          "size-3 sm:size-3.5 rounded-[3px] border cursor-pointer transition-all duration-150 hover:scale-125 hover:z-20",
                          LEVEL_CLASSES[day.level],
                          day.isToday && "ring-2 ring-primary ring-offset-1 ring-offset-card"
                        )}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Thông tin chi tiết khi hover & Chú thích mức độ */}
      <div className="h-6 flex items-center justify-between text-xs text-muted-foreground pt-1 border-t border-border/40">
        <div className="font-medium">
          {hoveredDay ? (
            <span className="text-foreground animate-in fade-in-0 duration-150">
              <strong className="text-primary">{hoveredDay.count} lượt ôn tập</strong> vào {hoveredDay.dayName} ({hoveredDay.formattedDate})
              {hoveredDay.isToday && " - Hôm nay"}
            </span>
          ) : (
            <span className="text-muted-foreground/70">Di chuột vào từng ô để xem chi tiết số lượt ôn tập</span>
          )}
        </div>

        {/* Chú thích mức độ */}
        <div className="flex items-center gap-1.5 text-[11px] shrink-0 font-medium">
          <span className="text-muted-foreground/70">Ít</span>
          {[0, 1, 2, 3, 4].map((lvl) => (
            <span
              key={lvl}
              className={cn("size-3 rounded-[2.5px] border", LEVEL_CLASSES[lvl])}
            />
          ))}
          <span className="text-muted-foreground/70">Nhiều</span>
        </div>
      </div>
    </div>
  );
}
