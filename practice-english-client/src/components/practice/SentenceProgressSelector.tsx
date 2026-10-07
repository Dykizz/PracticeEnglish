"use client";

import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface SentenceProgressSelectorProps {
  totalSentences: number;
  currentIndex: number;
  completedCount: number;
  onSelectSentence: (index: number) => void;
  className?: string;
}

export function SentenceProgressSelector({
  totalSentences,
  currentIndex,
  completedCount,
  onSelectSentence,
  className,
}: SentenceProgressSelectorProps) {
  const percent =
    totalSentences > 0
      ? Math.min(100, Math.max(0, Math.round((completedCount / totalSentences) * 100)))
      : 0;

  return (
    <div className={cn("space-y-3.5", className)}>
      <Progress value={percent} className="h-2 rounded-full" />

      <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-1 [scrollbar-width:none]">
        {Array.from({ length: totalSentences }).map((_, i) => {
          const sIndex = i + 1;
          const isCurrent = sIndex === currentIndex;
          const isDone = sIndex <= completedCount;
          const isAllowed = sIndex <= completedCount + 1;

          return (
            <button
              key={sIndex}
              disabled={!isAllowed}
              onClick={() => isAllowed && onSelectSentence(sIndex)}
              title={
                !isAllowed
                  ? `Hoàn thành câu ${completedCount + 1} để mở khóa câu này`
                  : isDone
                  ? `Xem lại câu ${sIndex}`
                  : `Làm câu ${sIndex}`
              }
              className={cn(
                "size-8 rounded-lg text-sm font-bold shrink-0 transition-all",
                isCurrent
                  ? "bg-primary text-primary-foreground shadow-xs ring-2 ring-primary/30 cursor-pointer"
                  : isDone
                    ? "bg-primary/15 text-primary hover:bg-primary/25 cursor-pointer"
                    : isAllowed
                      ? "bg-muted text-foreground hover:bg-muted/80 cursor-pointer border border-border/60"
                      : "bg-muted/30 text-muted-foreground/40 cursor-not-allowed border border-dashed border-border/40"
              )}
            >
              {sIndex}
            </button>
          );
        })}
      </div>
    </div>
  );
}
