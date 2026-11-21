"use client";

import { ToeicExamMode, ToeicSubmissionSummaryDto } from "@/types/toeic-dto";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatDurationText } from "@/lib/utils";
import { formatPartsLabel } from "@/app/(main)/toeic/lr/utils/toeic-session-utils";

interface ToeicScoreHeaderProps {
  examTitle?: string;
  submission: ToeicSubmissionSummaryDto;
  totalVocabCount: number;
  onOpenVocabDrawer: () => void;
  onRetakeExam: () => void;
}

export default function ToeicScoreHeader({
  examTitle,
  submission,
  totalVocabCount,
  onOpenVocabDrawer,
  onRetakeExam,
}: ToeicScoreHeaderProps) {
  const { totalScore, listeningScore, readingScore, cefrLevel } = submission;
  const isFull = submission.mode === ToeicExamMode.Full;
  const partPerf = submission.partPerformance ?? [];
  const incorrectCount =
    partPerf.length > 0
      ? partPerf.reduce((sum, p) => sum + p.incorrectCount, 0)
      : submission.totalQuestions - submission.correctCount;
  const unansweredCount = partPerf.reduce((sum, p) => sum + p.unansweredCount, 0);
  const completedAtLabel = formatDate(submission.completedAt);

  return (
    <div className="bg-card border border-border/80 rounded-2xl p-4 sm:p-6 shadow-2xs space-y-4 sm:space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          {examTitle && (
            <h1 className="text-base sm:text-lg font-bold text-foreground truncate" title={examTitle}>
              {examTitle}
            </h1>
          )}
          <span className="text-xs font-medium text-muted-foreground tabular-nums block">
            {isFull ? "Kết quả thi thử TOEIC chuẩn ETS" : "Kết quả buổi luyện tập TOEIC"}
            {completedAtLabel ? ` • ${completedAtLabel}` : ""}
          </span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          {totalVocabCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenVocabDrawer}
              className="flex-1 sm:flex-none rounded-xl text-xs font-medium cursor-pointer h-9 sm:h-8.5"
            >
              Sổ từ vựng ({totalVocabCount})
            </Button>
          )}

          <Button
            size="sm"
            onClick={onRetakeExam}
            className="flex-1 sm:flex-none rounded-xl text-xs font-semibold shadow-2xs cursor-pointer h-9 sm:h-8.5"
          >
            Làm lại đề này
          </Button>
        </div>
      </div>

      {isFull ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-center">
          <div className="lg:col-span-5 text-center lg:text-left space-y-1.5 sm:space-y-2">
            <div className="flex items-baseline justify-center lg:justify-start gap-2">
              <span className="text-5xl sm:text-6xl font-extrabold tracking-tight text-primary tabular-nums">
                {totalScore}
              </span>
              <span className="text-xl sm:text-2xl font-bold text-muted-foreground tabular-nums">
                / 990
              </span>
            </div>

            <div className="flex items-center justify-center lg:justify-start gap-2 pt-0.5 flex-wrap">
              <Badge
                variant="outline"
                className="bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30 text-xs font-semibold px-2.5 py-0.5"
              >
                CEFR: {cefrLevel}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {submission.proficiencySummary}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-2.5 sm:gap-3">
            <div className="p-3 sm:p-4 rounded-xl bg-muted/35 border border-border/70 space-y-1">
              <div className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider truncate">
                <span className="sm:hidden">Listening</span>
                <span className="hidden sm:inline">Listening Comprehension</span>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-foreground tabular-nums">
                {listeningScore}{" "}
                <span className="text-xs text-muted-foreground font-normal">/ 495</span>
              </div>
              <div className="text-[11px] sm:text-xs text-emerald-600 dark:text-emerald-400 font-medium tabular-nums">
                Đúng {submission.listeningRaw}/100 câu
              </div>
            </div>

            <div className="p-3 sm:p-4 rounded-xl bg-muted/35 border border-border/70 space-y-1">
              <div className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider truncate">
                <span className="sm:hidden">Reading</span>
                <span className="hidden sm:inline">Reading Comprehension</span>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-foreground tabular-nums">
                {readingScore}{" "}
                <span className="text-xs text-muted-foreground font-normal">/ 495</span>
              </div>
              <div className="text-[11px] sm:text-xs text-blue-600 dark:text-blue-400 font-medium tabular-nums">
                Đúng {submission.readingRaw}/100 câu
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-center">
          <div className="lg:col-span-5 text-center lg:text-left space-y-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Độ chính xác
            </div>
            <div className="text-5xl sm:text-6xl font-extrabold tracking-tight text-primary tabular-nums">
              {submission.accuracyPercentage.toFixed(2)}%
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-2.5 sm:gap-3">
            <div className="p-3 sm:p-4 rounded-xl bg-muted/35 border border-border/70 space-y-1">
              <div className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">
                Số câu đúng
              </div>
              <div className="text-xl sm:text-2xl font-bold text-foreground tabular-nums">
                {submission.correctCount}{" "}
                <span className="text-xs text-muted-foreground font-normal">
                  / {submission.totalQuestions} câu
                </span>
              </div>
              <div className="text-[11px] sm:text-xs text-muted-foreground">
                Luyện tập theo Part
              </div>
            </div>

            <div className="p-3 sm:p-4 rounded-xl bg-muted/35 border border-border/70 space-y-1">
              <div className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">
                Part đã chọn
              </div>
              <div className="text-base sm:text-lg font-bold text-foreground leading-snug">
                {formatPartsLabel(submission.selectedParts)}
              </div>
              <div className="text-[11px] sm:text-xs text-muted-foreground tabular-nums">
                {submission.selectedParts.length} Part • {submission.totalQuestions} câu
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center gap-x-5 gap-y-2 pt-4 border-t border-border/60 text-xs flex-wrap text-muted-foreground tabular-nums">
        <span>
          Thời gian:{" "}
          <strong className="text-foreground">
            {formatDurationText(submission.durationSpentSeconds)}
          </strong>
        </span>

        <span>
          Đúng:{" "}
          <strong className="text-emerald-600 dark:text-emerald-400">
            {submission.correctCount}
          </strong>
        </span>

        <span>
          Sai:{" "}
          <strong className="text-rose-600 dark:text-rose-400">
            {incorrectCount}
          </strong>
        </span>

        {unansweredCount > 0 && (
          <span>
            Bỏ qua: <strong className="text-foreground">{unansweredCount}</strong>
          </span>
        )}

        {isFull && (
          <span>
            Độ chính xác:{" "}
            <strong className="text-foreground">
              {submission.accuracyPercentage.toFixed(2)}%
            </strong>
          </span>
        )}
      </div>
    </div>
  );
}

