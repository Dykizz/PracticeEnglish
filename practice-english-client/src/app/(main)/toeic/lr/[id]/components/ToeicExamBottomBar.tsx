"use client";

import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  Flag,
  LayoutGrid,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ToeicExamBottomBarProps {
  onPrev: () => void;
  onNext: () => void;
  hasPrev: boolean;
  hasNext: boolean;
  isFlagged: boolean;
  onToggleFlag: () => void;
  onToggleReview: () => void;
  isReviewOpen: boolean;
  currentQuestionNumber: number;
  answeredCount: number;
  totalQuestions: number;
  flaggedCount: number;
  hidePrevNext?: boolean;
  hideReview?: boolean;
  hideFlag?: boolean;
}

export default function ToeicExamBottomBar({
  onPrev,
  onNext,
  hasPrev,
  hasNext,
  isFlagged,
  onToggleFlag,
  onToggleReview,
  isReviewOpen,
  currentQuestionNumber,
  answeredCount,
  totalQuestions,
  flaggedCount,
  hidePrevNext = false,
  hideReview = false,
  hideFlag = false,
}: ToeicExamBottomBarProps) {
  return (
    <footer className="min-h-14 shrink-0 border-t border-border/70 bg-card/95 backdrop-blur-md text-foreground px-3 sm:px-6 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] flex items-center justify-between select-none z-30 shadow-xs">
      <div className="flex items-center gap-2 sm:gap-3">
        {!hideFlag && (
          <>
            <button
              type="button"
              onClick={onToggleFlag}
              className={cn(
                "size-10 sm:size-8.5 rounded-lg flex items-center justify-center transition-all border cursor-pointer",
                isFlagged
                  ? "bg-amber-500 text-white border-amber-500 shadow-xs ring-2 ring-amber-500/30"
                  : "bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground border-border/80"
              )}
              title={isFlagged ? "Bỏ đánh dấu câu hỏi (Phím F)" : "Đánh dấu câu hỏi cần xem lại (Phím F)"}
            >
              <Flag className={cn("size-3.5 sm:size-4", isFlagged ? "fill-white" : "")} />
            </button>
            {flaggedCount > 0 && (
              <span className="text-2xs font-mono font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded-full flex items-center gap-1">
                <Flag className="size-2.5 fill-amber-500" />
                <span>{flaggedCount}</span>
              </span>
            )}

            <div className="h-4 w-px bg-border/60 mx-0.5 hidden sm:block" />
          </>
        )}

        <span
          className="text-2xs font-mono text-muted-foreground hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-muted/40 border border-border/60"
          title={`Đã trả lời ${answeredCount} trên tổng số ${totalQuestions} câu`}
        >
          <span className="size-1.5 rounded-full bg-emerald-500" />
          <span>Đã làm: <strong className="text-foreground">{answeredCount}</strong>/{totalQuestions}</span>
        </span>
      </div>

      <div className="inline-flex items-center p-0.5 rounded-xl bg-muted/50 border border-border/80 shadow-2xs">
        {!hidePrevNext && (
          <>
            <Button
              variant="ghost"
              size="icon"
              onClick={onPrev}
              disabled={!hasPrev}
              className="size-10 sm:size-8.5 rounded-lg text-foreground hover:bg-card disabled:opacity-30 cursor-pointer"
              title="Câu trước (Phím K hoặc ←)"
            >
              <ChevronLeft className="size-4.5" />
            </Button>

            <div className="w-px h-4 bg-border/60 mx-0.5" />
          </>
        )}

        {hideReview ? (
          <span
            className="h-10 sm:h-8.5 px-3 rounded-lg flex items-center font-mono text-xs font-bold text-foreground"
            title={`Câu hiện tại: ${currentQuestionNumber}/${totalQuestions}`}
          >
            {currentQuestionNumber}/{totalQuestions}
          </span>
        ) : (
          <Button
            variant="ghost"
            onClick={onToggleReview}
            className={cn(
              "h-10 sm:h-8.5 px-2.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer font-mono text-xs font-bold",
              isReviewOpen
                ? "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90"
                : "hover:bg-card text-foreground"
            )}
            title={`Câu hiện tại: ${currentQuestionNumber}/${totalQuestions} • Đã làm: ${answeredCount}/${totalQuestions} (Bấm để mở danh sách câu hỏi)`}
          >
            <LayoutGrid className="size-3.5" />
            <span>
              {currentQuestionNumber}/{totalQuestions}
            </span>
          </Button>
        )}

        {!hidePrevNext && (
          <>
            <div className="w-px h-4 bg-border/60 mx-0.5" />

            <Button
              variant="ghost"
              size="icon"
              onClick={onNext}
              disabled={!hasNext}
              className="size-10 sm:size-8.5 rounded-lg text-foreground hover:bg-card disabled:opacity-30 cursor-pointer"
              title="Câu tiếp theo (Phím J hoặc →)"
            >
              <ChevronRight className="size-4.5" />
            </Button>
          </>
        )}
      </div>
    </footer>
  );
}

