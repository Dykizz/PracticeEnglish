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
}

export function PracticeModeTabs({
  mode,
  onModeChange,
  sentenceLabel = "Luyện dịch từng câu",
  fullLabel = "Tự viết cả bài",
  sentenceDescription = "Chế độ luyện dịch từng câu có gợi ý chi tiết",
  fullDescription = "Chế độ tự do viết toàn bộ bài và AI chấm điểm",
  className,
}: PracticeModeTabsProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 border-b border-border/70 pb-3",
        className
      )}
    >
      <div className="inline-flex rounded-xl bg-muted/50 p-1.5 border border-border/60">
        <button
          onClick={() => onModeChange("sentence")}
          className={cn(
            "flex items-center gap-2 px-4 py-2 text-sm sm:text-base font-medium rounded-lg transition-all cursor-pointer",
            mode === "sentence"
              ? "bg-background text-foreground shadow-xs font-semibold"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <SplitSquareVertical className="size-4.5 text-primary" />
          <span>{sentenceLabel}</span>
        </button>

        <button
          onClick={() => onModeChange("full")}
          className={cn(
            "flex items-center gap-2 px-4 py-2 text-sm sm:text-base font-medium rounded-lg transition-all cursor-pointer",
            mode === "full"
              ? "bg-background text-foreground shadow-xs font-semibold"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <PenTool className="size-4.5 text-primary" />
          <span>{fullLabel}</span>
        </button>
      </div>

      <span className="text-sm text-muted-foreground hidden sm:inline">
        {mode === "sentence" ? sentenceDescription : fullDescription}
      </span>
    </div>
  );
}
