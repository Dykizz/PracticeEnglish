"use client";

import { useMemo, useState } from "react";
import type { DateRange } from "react-day-picker";
import { ToeicScoreTrendPointDto } from "@/types/toeic-dto";
import { cn, formatDate } from "@/lib/utils";
import DateRangePickerButton from "./DateRangePickerButton";

export type TimeRangeFilter = "7d" | "30d" | "90d" | "all" | "custom";
export type AttemptLimitFilter = 5 | 10 | 20 | "all";

const TIME_RANGE_OPTIONS: {
  value: Exclude<TimeRangeFilter, "custom">;
  label: string;
  days?: number;
}[] = [
  { value: "7d", label: "7 ngày", days: 7 },
  { value: "30d", label: "30 ngày", days: 30 },
  { value: "90d", label: "90 ngày", days: 90 },
  { value: "all", label: "Tất cả" },
];

const ATTEMPT_LIMIT_OPTIONS: { value: AttemptLimitFilter; label: string }[] = [
  { value: 5, label: "5 lượt" },
  { value: 10, label: "10 lượt" },
  { value: 20, label: "20 lượt" },
  { value: "all", label: "Tất cả" },
];

interface FullTestScoreChartProps {
  trendPoints: ToeicScoreTrendPointDto[];
  timeRange: TimeRangeFilter;
  onTimeRangeChange: (val: TimeRangeFilter) => void;
  chartDateRange: DateRange | undefined;
  onChartDateRangeChange: (range: DateRange | undefined) => void;
  attemptLimit: AttemptLimitFilter;
  onAttemptLimitChange: (val: AttemptLimitFilter) => void;
}

/**
 * Biểu đồ SVG tương tác hiển thị xu hướng điểm các lượt thi Full Test TOEIC.
 */
export default function FullTestScoreChart({
  trendPoints,
  timeRange,
  onTimeRangeChange,
  chartDateRange,
  onChartDateRangeChange,
  attemptLimit,
  onAttemptLimitChange,
}: FullTestScoreChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [showSkillLines, setShowSkillLines] = useState<boolean>(false);
  const [nowMs] = useState<number>(() => Date.now());

  const filteredPoints = useMemo(() => {
    const rangeDef = TIME_RANGE_OPTIONS.find((o) => o.value === timeRange);
    const cutoffMs =
      timeRange !== "custom" && rangeDef?.days
        ? nowMs - rangeDef.days * 86_400_000
        : null;

    const customFromMs =
      timeRange === "custom" && chartDateRange?.from
        ? new Date(
            chartDateRange.from.getFullYear(),
            chartDateRange.from.getMonth(),
            chartDateRange.from.getDate(),
            0,
            0,
            0,
            0
          ).getTime()
        : null;

    const customEndSource = chartDateRange?.to ?? chartDateRange?.from;
    const customToMs =
      timeRange === "custom" && customEndSource
        ? new Date(
            customEndSource.getFullYear(),
            customEndSource.getMonth(),
            customEndSource.getDate(),
            23,
            59,
            59,
            999
          ).getTime()
        : null;

    const fullOnly = trendPoints
      .filter((s) => {
        const ms = new Date(s.completedAt).getTime();
        if (Number.isNaN(ms)) return true;
        if (cutoffMs !== null && ms < cutoffMs) return false;
        if (customFromMs !== null && ms < customFromMs) return false;
        if (customToMs !== null && ms > customToMs) return false;
        return true;
      })
      .sort(
        (a, b) =>
          new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()
      );

    return attemptLimit === "all" ? fullOnly : fullOnly.slice(-attemptLimit);
  }, [trendPoints, timeRange, chartDateRange, attemptLimit, nowMs]);

  const maxY = 990;
  const yTicks = [0, 330, 660, 990];
  const width = 840;
  const height = 240;
  const padLeft = 40;
  const padRight = 20;
  const padTop = 22;
  const padBottom = 30;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const points = filteredPoints.map((sub, idx) => {
    const x =
      filteredPoints.length === 1
        ? padLeft + innerW / 2
        : padLeft + (idx / (filteredPoints.length - 1)) * innerW;
    const toY = (val: number) =>
      padTop + innerH - (Math.min(maxY, Math.max(0, val)) / maxY) * innerH;

    const d = new Date(sub.completedAt);
    const shortDate = Number.isNaN(d.getTime())
      ? ""
      : d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });

    return {
      x,
      yTotal: toY(sub.totalScore),
      yListening: toY(sub.listeningScore),
      yReading: toY(sub.readingScore),
      shortDate,
      sub,
    };
  });

  const buildPath = (coords: { x: number; y: number }[]) =>
    coords
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");

  const totalLinePath = buildPath(points.map((p) => ({ x: p.x, y: p.yTotal })));
  const listeningLinePath = buildPath(points.map((p) => ({ x: p.x, y: p.yListening })));
  const readingLinePath = buildPath(points.map((p) => ({ x: p.x, y: p.yReading })));

  const areaPath =
    points.length > 1
      ? `${totalLinePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`
      : "";

  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : null;

  return (
    <section className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-2xs space-y-4">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-foreground">
              Biểu đồ điểm Full Test theo thời gian
            </h2>
            <p className="text-xs text-muted-foreground">
              Hiển thị {filteredPoints.length} lượt thi Full Test gần nhất trong khoảng đã chọn
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowSkillLines((prev) => !prev)}
            className={cn(
              "self-start sm:self-auto px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer",
              showSkillLines
                ? "border-primary/50 bg-primary/10 text-primary"
                : "border-border/70 bg-muted/30 text-muted-foreground hover:text-foreground"
            )}
          >
            {showSkillLines ? "Đang hiện đường L / R" : "+ Hiện đường L / R"}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-muted-foreground mr-1">Thời gian:</span>
            <div className="inline-flex items-center p-0.5 rounded-lg bg-muted/60 border border-border/70">
              {TIME_RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setHoveredIdx(null);
                    onTimeRangeChange(opt.value);
                  }}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer",
                    timeRange === opt.value
                      ? "bg-background text-foreground shadow-2xs font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <DateRangePickerButton
              value={chartDateRange}
              onChange={(range) => {
                setHoveredIdx(null);
                onChartDateRangeChange(range);
              }}
              placeholder="Khoảng ngày"
              isActive={timeRange === "custom"}
              sizeClassName="h-7 rounded-lg px-2.5 text-xs font-normal justify-start gap-1.5"
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-muted-foreground mr-1">Số lượt:</span>
            <div className="inline-flex items-center p-0.5 rounded-lg bg-muted/60 border border-border/70">
              {ATTEMPT_LIMIT_OPTIONS.map((opt) => (
                <button
                  key={String(opt.value)}
                  type="button"
                  onClick={() => {
                    setHoveredIdx(null);
                    onAttemptLimitChange(opt.value);
                  }}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer tabular-nums",
                    attemptLimit === opt.value
                      ? "bg-background text-foreground shadow-2xs font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="min-h-8 rounded-lg bg-muted/30 border border-border/60 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
        {activePoint ? (
          <>
            <span className="text-muted-foreground">
              Ngày thi:{" "}
              <strong className="text-foreground">
                {formatDate(activePoint.sub.completedAt)}
              </strong>
            </span>
            <div className="flex items-center gap-3">
              <span className="font-bold text-primary">
                Tổng: {activePoint.sub.totalScore}/990
              </span>
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                L: {activePoint.sub.listeningScore}
              </span>
              <span className="text-sky-600 dark:text-sky-400 font-medium">
                R: {activePoint.sub.readingScore}
              </span>
              <span className="text-muted-foreground">
                ({activePoint.sub.accuracyPercentage.toFixed(2)}%)
              </span>
            </div>
          </>
        ) : (
          <div className="w-full flex flex-wrap items-center justify-between gap-2 text-muted-foreground">
            <span>Di chuột hoặc focus vào điểm để xem chi tiết từng lượt thi</span>
            {showSkillLines && (
              <div className="flex items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5 text-foreground">
                  <span className="w-3.5 h-0.5 bg-primary inline-block" /> Tổng (990)
                </span>
                <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                  <span className="w-3.5 h-0.5 border-t-2 border-dashed border-emerald-500 inline-block" />{" "}
                  Listening
                </span>
                <span className="inline-flex items-center gap-1.5 text-sky-600 dark:text-sky-400">
                  <span className="w-3.5 h-0.5 border-t-2 border-dotted border-sky-500 inline-block" />{" "}
                  Reading
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {points.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/80 bg-muted/20 p-10 text-center text-xs text-muted-foreground">
          Không có lượt thi Full Test nào trong khoảng thời gian đã chọn.
        </div>
      ) : (
        <div className="w-full rounded-xl border border-border/60 bg-muted/15 p-2 sm:p-3">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-52 sm:h-56 overflow-visible"
            role="img"
            aria-label="Biểu đồ điểm Full Test theo thời gian"
          >
            <defs>
              <linearGradient id="toeicScoreAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.2" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {yTicks.map((tick) => {
              const y = padTop + innerH - (tick / maxY) * innerH;
              return (
                <g key={tick}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity={0.12}
                    strokeDasharray="3 3"
                    className="text-foreground"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    className="fill-muted-foreground text-[10px] tabular-nums"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {activePoint && (
              <line
                x1={activePoint.x}
                y1={padTop}
                x2={activePoint.x}
                y2={padTop + innerH}
                stroke="currentColor"
                strokeOpacity={0.25}
                strokeDasharray="3 3"
                className="text-primary"
              />
            )}

            {areaPath && (
              <path
                d={areaPath}
                fill="url(#toeicScoreAreaGrad)"
                className="text-primary"
              />
            )}

            {showSkillLines && points.length > 1 && (
              <>
                <path
                  d={listeningLinePath}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth={1.75}
                  strokeDasharray="5 4"
                  strokeLinecap="round"
                />
                <path
                  d={readingLinePath}
                  fill="none"
                  stroke="#0ea5e9"
                  strokeWidth={1.75}
                  strokeDasharray="2 3"
                  strokeLinecap="round"
                />
              </>
            )}

            {points.length > 1 && (
              <path
                d={totalLinePath}
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-primary"
              />
            )}

            {points.map((pt, idx) => {
              const isActive = hoveredIdx === idx;
              return (
                <g
                  key={pt.sub.submissionId || idx}
                  tabIndex={0}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onFocus={() => setHoveredIdx(idx)}
                  onBlur={() => setHoveredIdx(null)}
                  className="cursor-pointer outline-none"
                  aria-label={`Ngày ${pt.shortDate}: ${pt.sub.totalScore} điểm`}
                >
                  <circle cx={pt.x} cy={pt.yTotal} r={16} fill="transparent" />

                  <text
                    x={pt.x}
                    y={pt.yTotal - 10}
                    textAnchor="middle"
                    className={cn(
                      "text-[10px] font-semibold tabular-nums transition-opacity",
                      isActive ? "fill-primary" : "fill-foreground/80"
                    )}
                  >
                    {pt.sub.totalScore}
                  </text>

                  <circle
                    cx={pt.x}
                    cy={pt.yTotal}
                    r={isActive ? 5.5 : 4}
                    className="fill-background stroke-primary transition-all"
                    strokeWidth={2.5}
                  />

                  <text
                    x={pt.x}
                    y={height - 6}
                    textAnchor="middle"
                    className="fill-muted-foreground text-[10px] tabular-nums"
                  >
                    {pt.shortDate}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </section>
  );
}
