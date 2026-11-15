"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { TOEIC_PART_CONFIGS, ToeicOptionChoice } from "@/types/toeic";
import { ToeicExamQuestionDto, ToeicQuestionStatDto } from "@/types/toeic-dto";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface QuestionInspectDialogProps {
  examId: string;
  questionStat: ToeicQuestionStatDto | null;
  realQuestion: ToeicExamQuestionDto | null;
  onClose: () => void;
}

export function QuestionInspectDialog({
  examId,
  questionStat,
  realQuestion,
  onClose,
}: QuestionInspectDialogProps) {
  return (
    <Dialog
      open={Boolean(questionStat)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-xl rounded-2xl max-h-[90vh] overflow-y-auto">
        {questionStat && (
          <QuestionInspectBody
            examId={examId}
            stat={questionStat}
            realQuestion={realQuestion}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function QuestionInspectBody({
  examId,
  stat,
  realQuestion,
  onClose,
}: {
  examId: string;
  stat: ToeicQuestionStatDto;
  realQuestion: ToeicExamQuestionDto | null;
  onClose: () => void;
}) {
  const answeredTotal = stat.accuracy + stat.wrongRate;
  const answeredAccuracy =
    answeredTotal > 0 ? (stat.accuracy / answeredTotal) * 100 : 0;

  const choiceKeys =
    TOEIC_PART_CONFIGS[stat.partNumber]?.choicesCount === 3
      ? [ToeicOptionChoice.A, ToeicOptionChoice.B, ToeicOptionChoice.C]
      : [
          ToeicOptionChoice.A,
          ToeicOptionChoice.B,
          ToeicOptionChoice.C,
          ToeicOptionChoice.D,
        ];

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex flex-wrap items-center gap-2">
          <span>
            Câu {stat.questionNumber} (Part {stat.partNumber})
          </span>
          {stat.attemptsCount > 0 && (
            <Badge
              variant="outline"
              className={cn(
                "text-xs",
                stat.accuracy >= 75
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : stat.accuracy >= 55
                    ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    : "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400"
              )}
            >
              Đúng {stat.accuracy.toFixed(1)}%
            </Badge>
          )}
        </DialogTitle>
        <DialogDescription className="tabular-nums">
          {stat.attemptsCount.toLocaleString()} lượt làm • Đáp án đúng:{" "}
          <strong>({stat.correctChoice})</strong>
          {stat.attemptsCount > 0 && (
            <>
              {" "}
              • Chính xác khi có làm:{" "}
              <strong>{answeredAccuracy.toFixed(1)}%</strong>
            </>
          )}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-3.5 text-sm">
        <div className="rounded-xl border border-border/70 bg-muted/25 p-3.5 space-y-2 tabular-nums">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              Đúng: {stat.accuracy.toFixed(1)}%
            </span>
            <span className="font-semibold text-rose-600 dark:text-rose-400">
              Sai: {stat.wrongRate.toFixed(1)}%
            </span>
            <span className="font-medium text-muted-foreground">
              Bỏ qua: {stat.skipRate.toFixed(1)}%
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden flex">
            <div className="h-full bg-emerald-500" style={{ width: `${stat.accuracy}%` }} />
            <div className="h-full bg-rose-500" style={{ width: `${stat.wrongRate}%` }} />
            <div
              className="h-full bg-slate-400/60 dark:bg-slate-600"
              style={{ width: `${stat.skipRate}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-border/70 bg-card p-3.5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Phân bố chọn phương án
          </p>
          <div className="space-y-1.5 tabular-nums">
            {choiceKeys.map((choiceKey) => {
              const rate = stat.choiceDistribution[choiceKey] ?? 0;
              const isCorrect = choiceKey === stat.correctChoice;
              const isTopDistractor = choiceKey === stat.topDistractor;

              return (
                <div key={choiceKey} className="flex items-center gap-2.5 text-xs">
                  <span
                    className={cn(
                      "w-7 font-bold shrink-0",
                      isCorrect
                        ? "text-emerald-600 dark:text-emerald-400"
                        : isTopDistractor
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-muted-foreground"
                    )}
                  >
                    ({choiceKey})
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        isCorrect
                          ? "bg-emerald-500"
                          : isTopDistractor
                            ? "bg-amber-500"
                            : "bg-slate-400/70"
                      )}
                      style={{ width: `${rate}%` }}
                    />
                  </div>
                  <span className="w-12 text-right font-medium text-foreground">
                    {rate.toFixed(1)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-border/70 bg-muted/30 p-3.5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Nội dung câu hỏi
          </p>
          <p className="font-medium text-foreground">
            {realQuestion?.promptEn ||
              `Câu hỏi số ${stat.questionNumber} thuộc ${TOEIC_PART_CONFIGS[stat.partNumber]?.name}.`}
          </p>
          {realQuestion?.options && realQuestion.options.length > 0 && (
            <div className="space-y-1.5 pt-1">
              {realQuestion.options.map((opt) => {
                const isCorrect =
                  opt.key === (realQuestion.correctChoice ?? stat.correctChoice);
                const isTopDistractor = opt.key === stat.topDistractor;
                return (
                  <div
                    key={opt.key}
                    className={cn(
                      "flex items-start gap-2 rounded-lg border px-2.5 py-1.5 text-xs",
                      isCorrect
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold"
                        : isTopDistractor
                          ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                          : "border-border/60 bg-background text-foreground"
                    )}
                  >
                    <span className="font-bold shrink-0">({opt.key})</span>
                    <span>{opt.text}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <DialogFooter className="gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="rounded-xl cursor-pointer"
        >
          Đóng
        </Button>
        <Link
          href={`/admin/toeic/${examId}/edit`}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 h-9 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <Pencil className="size-3.5" />
          <span>Sửa trong trình biên soạn</span>
        </Link>
      </DialogFooter>
    </>
  );
}
