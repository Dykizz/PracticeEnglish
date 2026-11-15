"use client";

import { ToeicExamMode, ToeicSubmissionSummaryDto } from "@/types/toeic-dto";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ToeicScoreHeaderProps {
  submission: ToeicSubmissionSummaryDto;
  totalVocabCount: number;
  onOpenVocabDrawer: () => void;
  onRetakeExam: () => void;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m} phút ${s} giây`;
}

function formatCompletedAt(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function ToeicScoreHeader({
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
  const completedAtLabel = formatCompletedAt(submission.completedAt);

  return (
    <div className="bg-card border border-border/80 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <span className="text-xs font-medium text-muted-foreground tabular-nums">
          {isFull ? "Kết quả thi thử TOEIC chuẩn ETS" : "Kết quả buổi luyện tập TOEIC"}
          {completedAtLabel ? ` • ${completedAtLabel}` : ""}
        </span>

        <div className="flex items-center gap-2">
          {totalVocabCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenVocabDrawer}
              className="rounded-xl text-xs font-medium cursor-pointer"
            >
              Sổ từ vựng ({totalVocabCount} từ)
            </Button>
          )}

          <Button
            size="sm"
            onClick={onRetakeExam}
            className="rounded-xl text-xs font-semibold shadow-2xs cursor-pointer"
          >
            Làm lại đề này
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-5 text-center lg:text-left space-y-2">
          <div className="flex items-baseline justify-center lg:justify-start gap-2">
            <span className="text-5xl sm:text-6xl font-extrabold tracking-tight text-primary font-mono tabular-nums">
              {totalScore}
            </span>
            <span className="text-xl sm:text-2xl font-bold text-muted-foreground font-mono">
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

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-4 rounded-xl bg-muted/35 border border-border/70 space-y-1">
            <div className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">
              Listening Comprehension
            </div>
            <div className="text-2xl font-bold text-foreground font-mono tabular-nums">
              {listeningScore}{" "}
              <span className="text-xs text-muted-foreground font-normal">/ 495</span>
            </div>
            <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium tabular-nums">
              Đúng {submission.listeningRaw} / 100 câu
            </div>
          </div>

          <div className="p-4 rounded-xl bg-muted/35 border border-border/70 space-y-1">
            <div className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">
              Reading Comprehension
            </div>
            <div className="text-2xl font-bold text-foreground font-mono tabular-nums">
              {readingScore}{" "}
              <span className="text-xs text-muted-foreground font-normal">/ 495</span>
            </div>
            <div className="text-xs text-blue-600 dark:text-blue-400 font-medium tabular-nums">
              Đúng {submission.readingRaw} / 100 câu
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-x-5 gap-y-2 pt-4 border-t border-border/60 text-xs flex-wrap text-muted-foreground tabular-nums">
        <span>
          Thời gian:{" "}
          <strong className="text-foreground">
            {formatDuration(submission.durationSpentSeconds)}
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

        <span>
          Độ chính xác:{" "}
          <strong className="text-foreground">
            {submission.accuracyPercentage.toFixed(2)}%
          </strong>
        </span>
      </div>
    </div>
  );
}

