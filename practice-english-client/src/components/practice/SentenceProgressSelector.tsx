"use client";

import { Check } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/use-auth-store";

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
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const percent =
    totalSentences > 0
      ? Math.min(100, Math.max(0, Math.round((completedCount / totalSentences) * 100)))
      : 0;

  return (
    <div
      className={cn(
        "rounded-2xl border border-border/70 bg-card/60 backdrop-blur-xs px-3.5 sm:px-5 py-2 sm:py-2.5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3",
        className
      )}
    >
      {/* Cụm nút số câu 1, 2, 3... */}
      <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 [scrollbar-width:none]">
        <span className="text-xs font-semibold text-muted-foreground mr-1 shrink-0">
          Câu:
        </span>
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
                "size-8 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center justify-center gap-0.5",
                isCurrent
                  ? "bg-primary text-primary-foreground shadow-xs ring-2 ring-primary/30 cursor-pointer"
                  : isDone
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 cursor-pointer border border-emerald-500/25 font-semibold"
                  : isAllowed
                  ? "bg-muted/80 text-foreground hover:bg-muted cursor-pointer border border-border/60"
                  : "bg-muted/30 text-muted-foreground/35 cursor-not-allowed border border-dashed border-border/40"
              )}
            >
              {isDone && !isCurrent ? (
                <Check className="size-3.5 stroke-[2.5]" />
              ) : (
                sIndex
              )}
            </button>
          );
        })}
      </div>

      {/* Tiến độ hoàn thành bài luyện */}
      {isAuthenticated && (
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-medium text-muted-foreground">
            Đã xong{" "}
            <strong className="text-foreground font-semibold">
              {completedCount}/{totalSentences}
            </strong>{" "}
            câu ({percent}%)
          </span>
          <Progress value={percent} className="w-20 sm:w-24 h-2 rounded-full" />
        </div>
      )}
    </div>
  );
}
