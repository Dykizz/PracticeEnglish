"use client";

import { useMemo } from "react";
import {
  ToeicPartNumber,
  ToeicOptionChoice,
  TOEIC_PART_CONFIGS,
} from "@/types/toeic";
import { ToeicExamGroupDto, ToeicExamQuestionDto } from "@/types/toeic-dto";
import { Flag, X, LayoutGrid } from "lucide-react";
import { useIsDesktopLg } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";

interface ToeicQuestionPaletteProps {
  questions: { question: ToeicExamQuestionDto; group: ToeicExamGroupDto }[];
  currentQuestionNumber: number;
  answers: Record<number, ToeicOptionChoice | null>;
  flags: Record<number, boolean>;
  onJumpToQuestion: (qNum: number) => void;
  isOpen: boolean;
  onClose: () => void;
  isReviewMode?: boolean;
  isPracticeMode?: boolean;
}

export default function ToeicQuestionPalette({
  questions,
  currentQuestionNumber,
  answers,
  flags,
  onJumpToQuestion,
  isOpen,
  onClose,
  isReviewMode = false,
  isPracticeMode = false,
}: ToeicQuestionPaletteProps) {
  const isDesktopLg = useIsDesktopLg();

  const partGroups = useMemo(() => {
    const groups: Record<
      number,
      { question: ToeicExamQuestionDto; group: ToeicExamGroupDto }[]
    > = {};
    questions.forEach((item) => {
      const p = item.question.partNumber;
      if (!groups[p]) groups[p] = [];
      groups[p].push(item);
    });
    return groups;
  }, [questions]);

  const answeredCount = useMemo(() => {
    return questions.filter((item) => {
      const val = answers[item.question.questionNumber];
      return val !== null && val !== undefined;
    }).length;
  }, [questions, answers]);

  const flaggedCount = useMemo(() => {
    return questions.filter((item) => flags[item.question.questionNumber]).length;
  }, [questions, flags]);

  const progressPercent = questions.length > 0
    ? Math.round((answeredCount / questions.length) * 100)
    : 0;

  const scrollToPart = (partNum: number) => {
    const el = document.getElementById(`palette-part-${partNum}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 right-0 z-50 lg:static lg:z-auto h-full shrink-0 border-l border-border/80 bg-card select-none flex flex-col overflow-hidden transition-all duration-300 ease-in-out shadow-xl lg:shadow-xs",
          isOpen
            ? "w-72 sm:w-80 lg:w-70 translate-x-0 opacity-100"
            : "w-0 translate-x-full lg:translate-x-0 border-l-0 opacity-0 pointer-events-none"
        )}
      >
        <div className="w-72 sm:w-80 lg:w-70 flex flex-col h-full shrink-0">
        <div className="p-3 border-b border-border/70 space-y-2.5 shrink-0 bg-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="size-6.5 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <LayoutGrid className="size-3.5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-foreground leading-tight">
                  Danh sách câu hỏi
                </h3>
                <p className="text-[11px] text-muted-foreground font-mono">
                  {answeredCount}/{questions.length} câu đã làm
                  {flaggedCount > 0 && ` • ${flaggedCount} đánh dấu`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
              title="Đóng bảng câu hỏi"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-primary h-full transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none">
            {Object.keys(partGroups).map((pStr) => {
              const pNum = Number(pStr);
              return (
                <button
                  key={pNum}
                  type="button"
                  onClick={() => scrollToPart(pNum)}
                  className="px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-muted/70 hover:bg-primary/15 hover:text-primary text-muted-foreground transition-colors shrink-0 cursor-pointer"
                >
                  Part {pNum}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-3.5">
          {Object.entries(partGroups).map(([partStr, items]) => {
            const partNum = Number(partStr) as ToeicPartNumber;
            const config = TOEIC_PART_CONFIGS[partNum];
            const partAnsweredCount = items.filter(
              (i) => answers[i.question.questionNumber] !== null && answers[i.question.questionNumber] !== undefined
            ).length;

            return (
              <div
                key={partNum}
                id={`palette-part-${partNum}`}
                className="space-y-1.5 scroll-mt-3"
              >
                <div className="flex items-center justify-between text-2xs font-bold text-muted-foreground uppercase tracking-wider px-1">
                  <span>
                    {config?.name || `Part ${partNum}`}
                  </span>
                  <span className="font-mono text-2xs font-semibold">
                    {partAnsweredCount}/{items.length}
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {items.map((item) => {
                    const qNum = item.question.questionNumber;
                    const userAnswer = answers[qNum];
                    const hasAnswer =
                      userAnswer !== null && userAnswer !== undefined;
                    const isGroupRevealed =
                      item.group.questions.length <= 1 ||
                      item.group.questions.every((q) => {
                        const ans = answers[q.questionNumber];
                        return ans !== null && ans !== undefined;
                      });
                    const showCorrectness =
                      (isReviewMode || (isPracticeMode && isGroupRevealed)) &&
                      Boolean(item.question.correctChoice);
                    const isCorrect =
                      showCorrectness &&
                      hasAnswer &&
                      userAnswer === item.question.correctChoice;
                    const isIncorrect =
                      showCorrectness &&
                      hasAnswer &&
                      userAnswer !== item.question.correctChoice;
                    const isFlagged = flags[qNum];
                    const isActive = qNum === currentQuestionNumber;

                    const cellClass = isCorrect
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40 font-bold"
                      : isIncorrect
                        ? "bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/40 font-bold"
                        : hasAnswer
                          ? "bg-primary text-primary-foreground shadow-2xs font-bold"
                          : isReviewMode
                            ? "bg-muted/50 text-muted-foreground hover:bg-muted border border-border/70"
                            : "bg-muted/50 text-foreground/80 hover:bg-muted border border-border/70";

                    const titleStatus = isCorrect
                      ? " (Đúng)"
                      : isIncorrect
                        ? " (Sai)"
                        : hasAnswer
                          ? " (Đã làm)"
                          : isReviewMode
                            ? " (Bỏ qua)"
                            : "";

                    return (
                      <button
                        key={qNum}
                        type="button"
                        onClick={() => {
                          onJumpToQuestion(qNum);
                          if (!isDesktopLg) {
                            onClose();
                          }
                        }}
                        className={cn(
                          "relative w-full aspect-square rounded-lg text-xs font-mono font-medium flex items-center justify-center transition-all cursor-pointer",
                          isActive
                            ? "ring-2 ring-primary ring-offset-2 ring-offset-background font-bold shadow-xs z-10"
                            : "",
                          cellClass
                        )}
                        title={`Câu ${qNum}${titleStatus}${isFlagged ? " [Đánh dấu]" : ""}`}
                      >
                        {isFlagged && (
                          <Flag className="absolute top-1 right-1 size-2 text-amber-500 fill-amber-500 z-10" />
                        )}
                        <span>{qNum}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-2.5 border-t border-border/70 bg-card text-2xs text-muted-foreground flex items-center justify-around shrink-0">
          {isReviewMode || isPracticeMode ? (
            <>
              <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-xs bg-emerald-500/30 border border-emerald-500/60 inline-block" />
                <span>Đúng</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-xs bg-rose-500/30 border border-rose-500/60 inline-block" />
                <span>Sai</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-xs bg-muted/60 border border-border/70 inline-block" />
                <span>{isReviewMode ? "Bỏ qua" : "Chưa làm"}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Flag className="size-2.5 text-amber-500 fill-amber-500 inline-block" />
                <span>Đánh dấu</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-xs bg-muted/60 border border-border/70 inline-block" />
                <span>Chưa làm</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-xs bg-primary inline-block" />
                <span>Đã làm</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Flag className="size-2.5 text-amber-500 fill-amber-500 inline-block" />
                <span>Đánh dấu</span>
              </div>
            </>
          )}
        </div>
      </div>
    </aside>
    </>
  );
}
