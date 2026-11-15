"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, RotateCcw } from "lucide-react";
import {
  ALL_TOEIC_PARTS,
  TOEIC_PART_CONFIGS,
  ToeicExamMode,
  ToeicPartNumber,
} from "@/types/toeic";
import { ToeicQuestionStatDto } from "@/types/toeic-dto";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

enum QuestionAnalysisViewMode {
  Heatmap = "heatmap",
  Flagged = "flagged",
}

const MODE_FILTER_TABS: { value: ToeicExamMode | undefined; label: string }[] = [
  { value: undefined, label: "Tất cả" },
  { value: ToeicExamMode.Full, label: "Full Test" },
  { value: ToeicExamMode.Practice, label: "Luyện tập" },
];

interface QuestionHeatmapProps {
  examId: string;
  modeFilter: ToeicExamMode | undefined;
  onModeFilterChange: (mode: ToeicExamMode | undefined) => void;
  questions: ToeicQuestionStatDto[];
  flaggedQuestions: ToeicQuestionStatDto[];
  isLoading: boolean;
  isFetching?: boolean;
  isError: boolean;
  onRetry: () => void;
  onSelectQuestion: (question: ToeicQuestionStatDto) => void;
}

export function QuestionHeatmap({
  examId,
  modeFilter,
  onModeFilterChange,
  questions,
  flaggedQuestions,
  isLoading,
  isFetching = false,
  isError,
  onRetry,
  onSelectQuestion,
}: QuestionHeatmapProps) {
  const [viewMode, setViewMode] = useState<QuestionAnalysisViewMode>(
    QuestionAnalysisViewMode.Heatmap
  );
  const [hoveredQuestion, setHoveredQuestion] = useState<ToeicQuestionStatDto | null>(
    null
  );

  const groupedByPart = useMemo(() => {
    const map = new Map<ToeicPartNumber, ToeicQuestionStatDto[]>();
    for (const part of ALL_TOEIC_PARTS) {
      map.set(part, []);
    }
    for (const q of questions) {
      map.get(q.partNumber)?.push(q);
    }
    return map;
  }, [questions]);

  const summary = useMemo(() => {
    let lowAccuracyCount = 0;
    let highSkipCount = 0;
    for (const q of questions) {
      if (q.attemptsCount > 0 && q.accuracy < 55) lowAccuracyCount += 1;
      if (q.attemptsCount > 0 && q.skipRate >= 15) highSkipCount += 1;
    }
    return { lowAccuracyCount, highSkipCount };
  }, [questions]);

  return (
    <section
      className={cn(
        "rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-2xs space-y-4 transition-opacity",
        isFetching && !isLoading && "opacity-75"
      )}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-foreground">
            Phân tích 200 câu hỏi (Đúng / Sai / Bỏ qua)
          </h2>
          <p className="text-xs text-muted-foreground">
            Bấm vào từng câu để xem tỷ lệ Đúng-Sai-Bỏ làm và phân bố chọn phương án A/B/C/D
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          <div
            role="tablist"
            aria-label="Lọc câu hỏi theo chế độ làm bài"
            className="inline-flex items-center p-1 rounded-xl bg-muted/60 border border-border/70"
          >
            {MODE_FILTER_TABS.map((tab) => {
              const isActive = modeFilter === tab.value;
              return (
                <button
                  key={tab.value ?? "all"}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    onModeFilterChange(tab.value);
                    setHoveredQuestion(null);
                  }}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer",
                    isActive
                      ? "bg-background text-foreground shadow-xs font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div
            role="tablist"
            aria-label="Chế độ xem phân tích câu hỏi"
            className="inline-flex items-center p-1 rounded-xl bg-muted/60 border border-border/70"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === QuestionAnalysisViewMode.Heatmap}
              onClick={() => setViewMode(QuestionAnalysisViewMode.Heatmap)}
              className={cn(
                "px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer",
                viewMode === QuestionAnalysisViewMode.Heatmap
                  ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Bản đồ 200 câu
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === QuestionAnalysisViewMode.Flagged}
              onClick={() => setViewMode(QuestionAnalysisViewMode.Flagged)}
              className={cn(
                "px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer tabular-nums",
                viewMode === QuestionAnalysisViewMode.Flagged
                  ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Top cần rà soát ({flaggedQuestions.length})
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-9 w-full rounded-xl" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-32 md:col-span-2 rounded-xl" />
          </div>
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/[0.05] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-rose-700 dark:text-rose-300 font-medium">
            Không thể tải dữ liệu phân tích từng câu hỏi.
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
      ) : viewMode === QuestionAnalysisViewMode.Heatmap ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-xs bg-emerald-500/80" />
                <span>≥ 75% đúng</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-xs bg-amber-500/80" />
                <span>55-74% đúng</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-xs bg-rose-500/85" />
                <span>&lt; 55% đúng ({summary.lowAccuracyCount})</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-xs bg-muted border border-border" />
                <span>Chưa có dữ liệu</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="relative size-2.5 rounded-xs bg-muted border border-border">
                  <span className="absolute -top-0.5 -right-0.5 size-1.5 rounded-full bg-slate-700 dark:bg-slate-200" />
                </span>
                <span>Bỏ qua ≥ 15% ({summary.highSkipCount})</span>
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-border/70 bg-muted/35 px-3.5 py-2 text-xs flex flex-wrap items-center justify-between gap-2 min-h-9 tabular-nums">
            {hoveredQuestion ? (
              hoveredQuestion.attemptsCount === 0 ? (
                <span className="font-medium text-muted-foreground">
                  Câu {hoveredQuestion.questionNumber} (Part {hoveredQuestion.partNumber}) • Chưa có lượt làm trong khoảng thời gian này
                </span>
              ) : (
                <>
                  <span className="font-semibold text-foreground">
                    Câu {hoveredQuestion.questionNumber} (Part {hoveredQuestion.partNumber}) • Đáp án:{" "}
                    <span className="text-emerald-600 dark:text-emerald-400">
                      {hoveredQuestion.correctChoice}
                    </span>
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                      Đúng {hoveredQuestion.accuracy.toFixed(1)}%
                    </span>
                    <span className="text-rose-600 dark:text-rose-400 font-semibold">
                      Sai {hoveredQuestion.wrongRate.toFixed(1)}%
                    </span>
                    <span className="text-muted-foreground font-medium">
                      Bỏ qua {hoveredQuestion.skipRate.toFixed(1)}%
                    </span>
                    {hoveredQuestion.topDistractor && (
                      <span className="text-muted-foreground">
                        • Nhiễu chính: {hoveredQuestion.topDistractor} (
                        {hoveredQuestion.topDistractorRate.toFixed(1)}%)
                      </span>
                    )}
                  </div>
                </>
              )
            ) : (
              <span className="text-muted-foreground">
                Di chuột vào một ô bất kỳ để xem nhanh chỉ số Đúng / Sai / Bỏ qua, hoặc bấm để kiểm tra chi tiết.
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ALL_TOEIC_PARTS.map((partNumber) => {
              const config = TOEIC_PART_CONFIGS[partNumber];
              const partQuestions = groupedByPart.get(partNumber) ?? [];
              const attemptedQuestions = partQuestions.filter((q) => q.attemptsCount > 0);
              const avgPartAcc =
                attemptedQuestions.length > 0
                  ? attemptedQuestions.reduce((sum, q) => sum + q.accuracy, 0) /
                    attemptedQuestions.length
                  : 0;

              return (
                <div
                  key={partNumber}
                  className={cn(
                    "rounded-xl border border-border/70 bg-muted/20 p-3.5 space-y-2.5",
                    partNumber === ToeicPartNumber.Part7 && "md:col-span-2"
                  )}
                >
                  <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                    <span className="font-semibold text-foreground">
                      Part {partNumber}: {config.vietnameseTitle}{" "}
                      <span className="text-muted-foreground font-normal">
                        ({config.startQuestionNumber}-{config.endQuestionNumber})
                      </span>
                    </span>
                    <span className="text-muted-foreground">
                      TB:{" "}
                      <strong className="text-foreground">
                        {attemptedQuestions.length > 0 ? `${avgPartAcc.toFixed(1)}%` : "—"}
                      </strong>
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {partQuestions.map((q) => {
                      const hasData = q.attemptsCount > 0;
                      const isHighSkip = hasData && q.skipRate >= 15;
                      const toneClass = !hasData
                        ? "bg-muted/50 text-muted-foreground border-border/60 hover:bg-muted"
                        : q.accuracy >= 75
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25"
                          : q.accuracy >= 55
                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30 hover:bg-amber-500/25"
                            : "bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/45 font-bold hover:bg-rose-500/30";

                      return (
                        <button
                          key={q.questionNumber}
                          type="button"
                          onClick={() => onSelectQuestion(q)}
                          onMouseEnter={() => setHoveredQuestion(q)}
                          onFocus={() => setHoveredQuestion(q)}
                          aria-label={
                            hasData
                              ? `Câu ${q.questionNumber}: Đúng ${q.accuracy.toFixed(1)}%, Sai ${q.wrongRate.toFixed(1)}%, Bỏ qua ${q.skipRate.toFixed(1)}%`
                              : `Câu ${q.questionNumber}: Chưa có dữ liệu`
                          }
                          className={cn(
                            "relative h-7 min-w-8 px-1 rounded-md border text-[11px] tabular-nums transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                            toneClass
                          )}
                        >
                          {q.questionNumber}
                          {isHighSkip && (
                            <span
                              aria-hidden="true"
                              className="absolute -top-0.5 -right-0.5 size-1.5 rounded-full bg-slate-700 dark:bg-slate-200 ring-1 ring-card"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              Phân biệt câu có thể sai đáp án (bỏ qua thấp, tập trung 1 nhiễu) và câu thiếu giờ (bỏ qua cao ở cuối đề)
            </span>
            <Link
              href={`/admin/toeic/${examId}/edit`}
              className="font-semibold text-primary hover:underline"
            >
              Mở trình chỉnh sửa câu hỏi →
            </Link>
          </div>

          {flaggedQuestions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border/80 py-8 text-center text-xs text-muted-foreground">
              Chưa có đủ dữ liệu câu hỏi trong khoảng thời gian này để xếp hạng.
            </div>
          ) : (
            <div className="overflow-x-auto border border-border/70 rounded-xl">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-border/70 bg-muted/40 text-xs text-muted-foreground">
                    <th className="py-2.5 px-3.5 font-semibold">Câu hỏi</th>
                    <th className="py-2.5 px-3.5 font-semibold">Part</th>
                    <th className="py-2.5 px-3.5 font-semibold">Đáp án</th>
                    <th className="py-2.5 px-3.5 font-semibold">Đúng</th>
                    <th className="py-2.5 px-3.5 font-semibold">Sai</th>
                    <th className="py-2.5 px-3.5 font-semibold">Bỏ qua</th>
                    <th className="py-2.5 px-3.5 font-semibold">Nhiễu chọn nhiều</th>
                    <th className="py-2.5 px-3.5 font-semibold text-right">Lượt làm</th>
                    <th className="py-2.5 px-3.5 font-semibold text-right">Kiểm tra</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {flaggedQuestions.map((q) => (
                    <tr
                      key={q.questionNumber}
                      className="hover:bg-muted/30 transition-colors"
                    >
                      <td className="py-3 px-3.5 font-bold text-foreground tabular-nums">
                        Câu {q.questionNumber}
                      </td>
                      <td className="py-3 px-3.5 text-muted-foreground">
                        Part {q.partNumber}
                      </td>
                      <td className="py-3 px-3.5">
                        <span className="inline-flex items-center justify-center size-6 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold text-xs">
                          {q.correctChoice}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 tabular-nums">
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          {q.accuracy.toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-3 px-3.5 tabular-nums">
                        <span className="font-bold text-rose-600 dark:text-rose-400">
                          {q.wrongRate.toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-3 px-3.5 tabular-nums">
                        <span
                          className={cn(
                            "font-semibold",
                            q.skipRate >= 15
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-muted-foreground"
                          )}
                        >
                          {q.skipRate.toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-3 px-3.5 tabular-nums text-muted-foreground">
                        {q.topDistractor ? (
                          <>
                            <span className="font-semibold text-amber-600 dark:text-amber-400">
                              {q.topDistractor}
                            </span>{" "}
                            ({q.topDistractorRate.toFixed(1)}%)
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="py-3 px-3.5 text-right text-muted-foreground tabular-nums">
                        {q.attemptsCount.toLocaleString()}
                      </td>
                      <td className="py-3 px-3.5 text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => onSelectQuestion(q)}
                          className="h-7 px-2.5 rounded-lg text-xs font-medium text-primary hover:bg-primary/10 cursor-pointer gap-1"
                        >
                          <Eye className="size-3.5" />
                          <span>Xem nhanh</span>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
