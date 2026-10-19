"use client";

import { PenTool, SplitSquareVertical } from "lucide-react";
import { cn } from "@/lib/utils";

export type PracticeMode = "sentence" | "full";

interface PracticeModeTabsProps {
  mode: PracticeMode;
  onModeChange: (mode: PracticeMode) => void;
  sentenceLabel?: string;
  fullLabel?: string;
  sentenceDescription?: string;
  fullDescription?: string;
  className?: string;
  hideDescription?: boolean;
}

export function PracticeModeTabs({
  mode,
  onModeChange,
  sentenceLabel = "Luyện dịch từng câu",
  fullLabel = "Tự viết cả bài",
  sentenceDescription = "Chế độ luyện dịch từng câu có gợi ý chi tiết",
  fullDescription = "Chế độ tự do viết toàn bộ bài và AI chấm điểm",
  className,
  hideDescription = false,
}: PracticeModeTabsProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 border-b border-border/70 pb-3",
        className
      )}
    >
      <div className="inline-flex rounded-xl bg-muted/50 p-1 border border-border/60">
        <button
          onClick={() => onModeChange("sentence")}
          className={cn(
            "flex items-center gap-2 px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all cursor-pointer",
            mode === "sentence"
              ? "bg-background text-foreground shadow-2xs font-semibold"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <SplitSquareVertical className="size-4 text-primary" />
          <span>{sentenceLabel}</span>
        </button>

        <button
          onClick={() => onModeChange("full")}
          className={cn(
            "flex items-center gap-2 px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all cursor-pointer",
            mode === "full"
              ? "bg-background text-foreground shadow-2xs font-semibold"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <PenTool className="size-4 text-primary" />
          <span>{fullLabel}</span>
        </button>
      </div>

      {!hideDescription && (
        <span className="text-xs sm:text-sm text-muted-foreground hidden lg:inline">
          {mode === "sentence" ? sentenceDescription : fullDescription}
        </span>
      )}
    </div>
  );
}
