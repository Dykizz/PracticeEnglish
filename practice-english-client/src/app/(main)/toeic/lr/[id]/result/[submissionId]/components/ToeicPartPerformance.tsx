"use client";

import { cn } from "@/lib/utils";
import {
  ALL_TOEIC_PARTS,
  evaluatePartPace,
  TOEIC_PART_CONFIGS,
  ToeicExamMode,
  ToeicPartNumber,
  ToeicSectionType,
} from "@/types/toeic";
import { ToeicPartPerformanceDto } from "@/types/toeic-dto";

interface ToeicPartPerformanceProps {
  partPerformance: ToeicPartPerformanceDto[];
  mode?: ToeicExamMode;
}

export default function ToeicPartPerformance({
  partPerformance,
  mode = ToeicExamMode.Full,
}: ToeicPartPerformanceProps) {
  const perfByPart = new Map(partPerformance.map((item) => [item.partNumber, item]));
  const selectedParts =
    partPerformance.length > 0
      ? partPerformance.map((p) => p.partNumber).sort((a, b) => a - b)
      : ALL_TOEIC_PARTS;

  const partsList = selectedParts.map((p) => ({
    partNumber: p,
    config: TOEIC_PART_CONFIGS[p],
    perf: perfByPart.get(p) || {
      partNumber: p,
      section: TOEIC_PART_CONFIGS[p].section,
      totalQuestions: TOEIC_PART_CONFIGS[p].questionCount,
      correctCount: 0,
      incorrectCount: 0,
      unansweredCount: 0,
      accuracyPercentage: 0,
    },
  }));

  const listeningParts = partsList.filter(
    (p) => p.config.section === ToeicSectionType.Listening
  );
  const readingParts = partsList.filter(
    (p) => p.config.section === ToeicSectionType.Reading
  );

  const sorted = [...partsList].sort(
    (a, b) => b.perf.accuracyPercentage - a.perf.accuracyPercentage
  );
  const strongestPart = sorted[0];
  const weakestPart = sorted[sorted.length - 1];

  return (
    <div className="bg-card border border-border/80 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-border/60 gap-2 flex-wrap">
        <h2 className="text-base sm:text-lg font-bold text-foreground">
          Phân tích năng lực theo từng Part
        </h2>
        <span className="text-xs text-muted-foreground">
          {selectedParts.length === 7
            ? "Đầy đủ 7 Part"
            : `Đã chọn ${selectedParts.length} Part`}
        </span>
      </div>

      <div
        className={cn(
          "grid grid-cols-1 gap-5 sm:gap-6",
          listeningParts.length > 0 && readingParts.length > 0 && "md:grid-cols-2"
        )}
      >
        {listeningParts.length > 0 && (
          <PartSectionGroup
            title="Listening (Part 1-4)"
            items={listeningParts}
            mode={mode}
          />
        )}
        {readingParts.length > 0 && (
          <PartSectionGroup
            title="Reading (Part 5-7)"
            items={readingParts}
            mode={mode}
          />
        )}
      </div>

      {strongestPart && weakestPart && partsList.length > 1 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
          <div className="p-3.5 rounded-xl bg-emerald-500/8 border border-emerald-500/20 space-y-0.5">
            <div className="font-semibold text-emerald-700 dark:text-emerald-300">
              Thế mạnh: {strongestPart.config.name} ({strongestPart.perf.accuracyPercentage.toFixed(2)}%)
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Duy trì tốc độ và phản xạ ổn định ở phần này.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-500/8 border border-amber-500/20 space-y-0.5">
            <div className="font-semibold text-amber-700 dark:text-amber-300">
              Cần cải thiện: {weakestPart.config.name} ({weakestPart.perf.accuracyPercentage.toFixed(2)}%)
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Mở &quot;Xem bài làm&quot; để rà soát lại các câu sai và bẫy thường gặp.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function PartSectionGroup({
  title,
  items,
  mode,
}: {
  title: string;
  items: {
    partNumber: ToeicPartNumber;
    config: (typeof TOEIC_PART_CONFIGS)[ToeicPartNumber];
    perf: ToeicPartPerformanceDto;
  }[];
  mode: ToeicExamMode;
}) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        {title}
      </h3>
      <div className="space-y-3 bg-muted/20 p-4 rounded-xl border border-border/60">
        {items.map(({ partNumber, config, perf }) => {
          const acc = perf.accuracyPercentage;
          const color =
            acc >= 80
              ? "bg-emerald-500"
              : acc >= 60
                ? "bg-blue-500"
                : "bg-rose-500";
          const questionDenom =
            mode === ToeicExamMode.Practice
              ? perf.correctCount + perf.incorrectCount
              : perf.totalQuestions;
          const avgSec =
            perf.timeSpentSeconds && perf.timeSpentSeconds > 0 && questionDenom > 0
              ? perf.timeSpentSeconds / questionDenom
              : null;
          const pace =
            avgSec !== null ? evaluatePartPace(partNumber, avgSec, acc) : null;

          return (
            <div key={partNumber} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs gap-2">
                <span className="font-medium text-foreground">{config.name}</span>
                <span className="font-mono text-xs text-muted-foreground tabular-nums shrink-0">
                  {perf.correctCount}/{perf.totalQuestions} ({acc.toFixed(2)}%)
                </span>
              </div>

              <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                <div
                  className={cn("h-full rounded-full transition-all duration-500", color)}
                  style={{ width: `${acc}%` }}
                />
              </div>

              {avgSec !== null && pace && (
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] leading-snug">
                  <span className="text-muted-foreground tabular-nums">
                    Tốc độ: {avgSec.toFixed(1)}s/câu{" "}
                    <span className="text-muted-foreground/70">(mốc ≤{pace.targetSeconds}s)</span>
                  </span>
                  <span
                    className={cn(
                      "font-medium",
                      pace.status === "fast"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : pace.status === "near"
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-rose-600 dark:text-rose-400"
                    )}
                  >
                    {pace.feedbackMessage}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

