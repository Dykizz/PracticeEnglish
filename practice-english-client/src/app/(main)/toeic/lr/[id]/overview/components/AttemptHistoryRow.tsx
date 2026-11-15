import Link from "next/link";
import { ToeicExamMode, ToeicSubmissionSummaryDto } from "@/types/toeic-dto";
import { Badge } from "@/components/ui/badge";
import { cn, formatDate } from "@/lib/utils";
import { formatDurationShort, formatPartsLabel } from "../../../utils/toeic-session-utils";

interface AttemptHistoryRowProps {
  submission: ToeicSubmissionSummaryDto;
  examSlugOrId: string;
}

export default function AttemptHistoryRow({
  submission,
  examSlugOrId,
}: AttemptHistoryRowProps) {
  const isFull = submission.mode === ToeicExamMode.Full;
  const subId = submission.id;
  const partPerf = submission.partPerformance ?? [];
  const unansweredCount = partPerf.reduce((sum, p) => sum + p.unansweredCount, 0);
  const answeredCount =
    partPerf.length > 0
      ? partPerf.reduce((sum, p) => sum + p.correctCount + p.incorrectCount, 0)
      : submission.totalQuestions;

  return (
    <div className="p-3.5 sm:p-4 bg-card hover:bg-muted/30 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="space-y-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className={cn(
              "text-xs font-medium",
              isFull
                ? "border-primary/30 bg-primary/10 text-primary"
                : "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400"
            )}
          >
            {isFull ? "Full Test" : "Luyện tập"}
          </Badge>
          {isFull && submission.cefrLevel && (
            <Badge
              variant="outline"
              className="text-xs font-semibold border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400"
            >
              {submission.cefrLevel}
            </Badge>
          )}
          <span className="text-xs text-muted-foreground">
            {formatPartsLabel(submission.selectedParts)}
          </span>
        </div>

        <p className="text-xs text-muted-foreground tabular-nums">
          {formatDate(submission.completedAt)} • Thời gian:{" "}
          {formatDurationShort(submission.durationSpentSeconds)}
        </p>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
        <div className="text-left sm:text-right tabular-nums">
          {isFull ? (
            <>
              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                {submission.totalScore}/990 điểm
              </p>
              <p className="text-xs text-muted-foreground">
                L: {submission.listeningScore} • R: {submission.readingScore} ({submission.accuracyPercentage.toFixed(2)}%)
              </p>
            </>
          ) : (
            <>
              <p className="text-sm font-bold text-foreground">
                {unansweredCount > 0
                  ? `${submission.correctCount}/${answeredCount} câu đã làm`
                  : `${submission.correctCount}/${submission.totalQuestions} câu đúng`}
              </p>
              <p className="text-xs text-muted-foreground">
                Chính xác{" "}
                <span
                  className={cn(
                    "font-semibold",
                    submission.accuracyPercentage >= 75
                      ? "text-emerald-600 dark:text-emerald-400"
                      : submission.accuracyPercentage >= 50
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-rose-600 dark:text-rose-400"
                  )}
                >
                  {submission.accuracyPercentage.toFixed(2)}%
                </span>
                {unansweredCount > 0 ? ` • Bỏ qua ${unansweredCount}` : ""}
              </p>
            </>
          )}
        </div>

        <Link
          href={`/toeic/lr/${examSlugOrId}/result/${subId}`}
          className="inline-flex items-center justify-center rounded-lg border border-input bg-background px-3 h-8 text-xs font-medium hover:border-primary/40 hover:bg-primary/5 hover:text-primary transition-colors shrink-0"
        >
          Xem chi tiết
        </Link>
      </div>
    </div>
  );
}
