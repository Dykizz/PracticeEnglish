"use client";

import { useState } from "react";
import { ToeicDailyTrendPointDto } from "@/types/toeic-dto";
import { cn } from "@/lib/utils";

interface SubmissionTrendChartProps {
  data: ToeicDailyTrendPointDto[];
}

export function SubmissionTrendChart({ data }: SubmissionTrendChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const maxTotal = Math.max(
    ...data.map((d) => d.fullCount + d.practiceCount),
    1
  );
  const activePoint = activeIndex !== null ? data[activeIndex] : null;

  return (
    <section className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-foreground">
            Xu hướng lượt nộp bài theo ngày
          </h2>
          <p className="text-xs text-muted-foreground">
            Theo dõi biến động lượt thi Full Test và Luyện tập để phát hiện ngày bất thường
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs text-muted-foreground shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-xs bg-emerald-500 inline-block" />
            Full Test
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-xs bg-sky-500/80 inline-block" />
            Luyện tập
          </span>
        </div>
      </div>

      <div className="min-h-8 flex items-center rounded-xl border border-border/70 bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
        {activePoint ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-foreground tabular-nums">
            <span className="font-semibold">Ngày {activePoint.dateLabel}</span>
            <span className="text-muted-foreground">•</span>
            <span>
              Tổng:{" "}
              <strong>{activePoint.fullCount + activePoint.practiceCount}</strong>{" "}
              lượt ({activePoint.fullCount} Full • {activePoint.practiceCount} Luyện tập)
            </span>
            <span className="text-muted-foreground">•</span>
            <span>
              Độ chính xác TB:{" "}
              <strong className="text-amber-600 dark:text-amber-400">
                {activePoint.avgAccuracy.toFixed(1)}%
              </strong>
            </span>
          </div>
        ) : (
          <span>Di chuột hoặc focus vào từng ngày để xem chi tiết lượt nộp và độ chính xác</span>
        )}
      </div>

      {data.length === 0 ? (
        <div className="h-44 flex items-center justify-center rounded-xl border border-dashed border-border/80 text-xs text-muted-foreground">
          Chưa có lượt nộp bài nào trong khoảng thời gian này.
        </div>
      ) : (
        <div
          className="flex items-end gap-1 sm:gap-2 h-44 pt-2 px-1"
          role="img"
          aria-label="Biểu đồ xu hướng lượt nộp bài theo ngày"
        >
          {data.map((point, idx) => {
            const total = point.fullCount + point.practiceCount;
            const totalPct =
              total === 0 ? 4 : Math.max(10, Math.round((total / maxTotal) * 100));
            const fullSharePct =
              total > 0 ? Math.round((point.fullCount / total) * 100) : 0;
            const isActive = activeIndex === idx;
            const labelStep = data.length > 40 ? 7 : data.length > 18 ? 3 : 1;
            const showLabel =
              idx === 0 || idx === data.length - 1 || idx % labelStep === 0;

            return (
              <button
                key={point.date || point.dateLabel}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseLeave={() => setActiveIndex(null)}
                onFocus={() => setActiveIndex(idx)}
                onBlur={() => setActiveIndex(null)}
                className="group flex-1 flex flex-col items-center h-full justify-end gap-1.5 focus:outline-none cursor-pointer min-w-0"
                aria-label={`Ngày ${point.dateLabel}: ${total} lượt (${point.fullCount} Full Test, ${point.practiceCount} Luyện tập)`}
              >
                <span
                  className={cn(
                    "text-[10px] font-semibold tabular-nums transition-opacity",
                    isActive
                      ? "opacity-100 text-foreground"
                      : "opacity-0 group-hover:opacity-100 text-muted-foreground"
                  )}
                >
                  {total}
                </span>

                <div className="w-full flex-1 flex items-end justify-center">
                  {total === 0 ? (
                    <div
                      className={cn(
                        "w-full max-w-8 h-1 rounded-full bg-muted transition-colors",
                        isActive && "bg-primary/40"
                      )}
                    />
                  ) : (
                    <div
                      className={cn(
                        "w-full max-w-8 rounded-t-md overflow-hidden flex flex-col justify-end transition-all duration-200 border",
                        isActive
                          ? "border-primary ring-2 ring-primary/25"
                          : "border-transparent group-hover:border-border"
                      )}
                      style={{ height: `${totalPct}%` }}
                    >
                      <div
                        className="w-full bg-sky-500/80 transition-colors group-hover:bg-sky-500"
                        style={{ height: `${100 - fullSharePct}%` }}
                      />
                      <div
                        className="w-full bg-emerald-500 transition-colors"
                        style={{ height: `${fullSharePct}%` }}
                      />
                    </div>
                  )}
                </div>

                <span className="text-[10px] text-muted-foreground tabular-nums truncate w-full text-center h-3.5">
                  {showLabel ? point.dateLabel : ""}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
