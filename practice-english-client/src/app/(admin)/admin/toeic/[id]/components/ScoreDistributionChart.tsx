"use client";

import { useState } from "react";
import { ToeicScoreBand } from "@/types/toeic";
import { ToeicScoreBandStatDto } from "@/types/toeic-dto";
import { cn } from "@/lib/utils";

const SCORE_BAND_LABELS: Record<
  ToeicScoreBand,
  { shortLabel: string; rangeLabel: string; cefrHint: string }
> = {
  [ToeicScoreBand.Under350]: {
    shortLabel: "<350",
    rangeLabel: "Dưới 350",
    cefrHint: "A2",
  },
  [ToeicScoreBand.Band350To495]: {
    shortLabel: "350-495",
    rangeLabel: "350 - 495",
    cefrHint: "B1-",
  },
  [ToeicScoreBand.Band500To645]: {
    shortLabel: "500-645",
    rangeLabel: "500 - 645",
    cefrHint: "B1",
  },
  [ToeicScoreBand.Band650To795]: {
    shortLabel: "650-795",
    rangeLabel: "650 - 795",
    cefrHint: "B2",
  },
  [ToeicScoreBand.Band800To900]: {
    shortLabel: "800-900",
    rangeLabel: "800 - 900",
    cefrHint: "B2+",
  },
  [ToeicScoreBand.Above900]: {
    shortLabel: ">900",
    rangeLabel: "Trên 900",
    cefrHint: "C1",
  },
};

interface ScoreDistributionChartProps {
  data: ToeicScoreBandStatDto[];
  avgScore: number;
  totalFullAttempts: number;
}

export function ScoreDistributionChart({
  data,
  avgScore,
  totalFullAttempts,
}: ScoreDistributionChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  const activeItem = activeIndex !== null ? data[activeIndex] : null;
  const activeMeta = activeItem
    ? (SCORE_BAND_LABELS[activeItem.band] ?? {
        shortLabel: String(activeItem.band),
        rangeLabel: String(activeItem.band),
        cefrHint: "—",
      })
    : null;

  return (
    <section className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-2xs space-y-5 flex flex-col justify-between">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-foreground">
            Phân bố điểm Full Test
          </h2>
          <p className="text-xs text-muted-foreground">
            Thống kê trên {totalFullAttempts.toLocaleString()} lượt nộp bài thi mô phỏng 120 phút
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-3 py-1.5 text-xs self-start sm:self-auto">
          <span className="text-muted-foreground">Trung bình:</span>
          <strong className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {avgScore} / 990
          </strong>
        </div>
      </div>

      <div className="min-h-8 flex items-center rounded-xl border border-border/70 bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
        {activeItem && activeMeta ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-foreground tabular-nums">
            <span className="font-semibold">Mốc {activeMeta.rangeLabel}</span>
            <span className="text-muted-foreground">•</span>
            <span>
              <strong className="text-emerald-600 dark:text-emerald-400">
                {activeItem.count}
              </strong>{" "}
              lượt ({activeItem.percentage.toFixed(1)}%)
            </span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">CEFR tham chiếu: {activeMeta.cefrHint}</span>
          </div>
        ) : (
          <span>Di chuột hoặc focus vào từng cột để xem số lượt thi theo mốc điểm</span>
        )}
      </div>

      <div
        className="grid grid-cols-6 gap-2.5 sm:gap-4 items-end h-52 pt-4 px-1"
        role="img"
        aria-label="Biểu đồ phân bố điểm Full Test TOEIC theo 6 mốc"
      >
        {data.map((item, idx) => {
          const meta = SCORE_BAND_LABELS[item.band] ?? {
            shortLabel: String(item.band),
            rangeLabel: String(item.band),
            cefrHint: "—",
          };
          const heightPct = Math.max(8, Math.round((item.count / maxCount) * 100));
          const isActive = activeIndex === idx;
          const isPeak = item.count === maxCount;

          return (
            <button
              key={item.band}
              type="button"
              onMouseEnter={() => setActiveIndex(idx)}
              onMouseLeave={() => setActiveIndex(null)}
              onFocus={() => setActiveIndex(idx)}
              onBlur={() => setActiveIndex(null)}
              className="group flex flex-col items-center h-full justify-end gap-2 focus:outline-none cursor-pointer"
              aria-label={`Mốc ${meta.rangeLabel}: ${item.count} lượt (${item.percentage}%)`}
            >
              <span
                className={cn(
                  "text-[11px] font-semibold tabular-nums transition-colors",
                  isActive || isPeak
                    ? "text-foreground"
                    : "text-muted-foreground group-hover:text-foreground"
                )}
              >
                {item.percentage.toFixed(1)}%
              </span>

              <div className="w-full flex-1 flex items-end justify-center">
                <div
                  className={cn(
                    "w-full max-w-12 rounded-t-lg transition-all duration-200 border",
                    isActive
                      ? "bg-emerald-500 border-emerald-400 shadow-sm ring-2 ring-emerald-500/25"
                      : isPeak
                        ? "bg-emerald-500/80 border-emerald-500/40 group-hover:bg-emerald-500"
                        : "bg-sky-500/65 border-sky-500/30 group-hover:bg-sky-500/90"
                  )}
                  style={{ height: `${heightPct}%` }}
                />
              </div>

              <div className="text-center space-y-0.5">
                <p className="text-[11px] sm:text-xs font-semibold text-foreground tabular-nums">
                  {meta.shortLabel}
                </p>
                <p className="text-[10px] text-muted-foreground tabular-nums">
                  {item.count} lượt
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
