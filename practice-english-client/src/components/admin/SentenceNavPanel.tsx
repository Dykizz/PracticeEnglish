"use client";

import { Compass } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NavSentenceItem {
  orderIndex: number;
  vietnameseText?: string;
  englishText?: string;
}

interface SentenceNavPanelProps<T extends NavSentenceItem = NavSentenceItem> {
  sentences: T[];
  activeOrderIndex: number | null;
  onSelectSentence: (orderIndex: number) => void;
}

export function SentenceNavPanel<T extends NavSentenceItem>({
  sentences,
  activeOrderIndex,
  onSelectSentence,
}: SentenceNavPanelProps<T>) {
  const total = sentences.length;
  if (total === 0) return null;

  const completedCount = sentences.filter(
    (s) => s.vietnameseText?.trim() && s.englishText?.trim()
  ).length;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 p-3.5 bg-muted/20 border border-border/70 rounded-2xl">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-sm font-semibold text-foreground/85 mr-1 flex items-center gap-1.5 select-none shrink-0">
          <Compass className="size-4 text-primary" />
          <span>Điều hướng:</span>
        </span>

        {sentences.map((sentence, idx) => {
          const isCompleted = Boolean(
            sentence.vietnameseText?.trim() && sentence.englishText?.trim()
          );
          const isActive = activeOrderIndex === sentence.orderIndex;

          return (
            <button
              key={sentence.orderIndex || idx}
              type="button"
              onClick={() => onSelectSentence(sentence.orderIndex)}
              title={`Câu ${sentence.orderIndex}: ${
                isCompleted ? "Đã nhập đủ" : "Chưa hoàn thiện"
              }\n${
                sentence.vietnameseText
                  ? sentence.vietnameseText.slice(0, 50) + "..."
                  : "Chưa có tiếng Việt"
              }`}
              className={cn(
                "h-8 min-w-[32px] px-2.5 rounded-lg text-sm font-semibold transition-all select-none flex items-center justify-center",
                isActive
                  ? "bg-primary text-primary-foreground shadow-xs ring-2 ring-primary ring-offset-1 ring-offset-background font-bold scale-105"
                  : isCompleted
                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20"
                  : "bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/20"
              )}
            >
              {sentence.orderIndex}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3.5 text-xs sm:text-sm text-muted-foreground ml-auto shrink-0 select-none">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-emerald-500" />
          <span>Đã xong</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-amber-500" />
          <span>Chưa xong</span>
        </span>
        <span className="font-semibold text-foreground">
          {completedCount}/{total} câu
        </span>
      </div>
    </div>
  );
}
