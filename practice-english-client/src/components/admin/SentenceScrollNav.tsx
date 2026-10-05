"use client";

import { Compass } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ScrollNavSentenceItem {
  orderIndex: number;
  vietnameseText?: string;
  englishText?: string;
}

interface SentenceScrollNavProps {
  sentences: ScrollNavSentenceItem[];
  activeOrderIndex?: number | null;
  onSelectSentence?: (orderIndex: number) => void;
  className?: string;
}

export function SentenceScrollNav({
  sentences,
  activeOrderIndex,
  onSelectSentence,
  className,
}: SentenceScrollNavProps) {
  if (!sentences || sentences.length === 0) return null;

  const sortedSentences = sentences
    .slice()
    .sort((a, b) => a.orderIndex - b.orderIndex);

  const handleClick = (orderIndex: number) => {
    if (onSelectSentence) {
      onSelectSentence(orderIndex);
    } else {
      const card = document.getElementById(`sentence-card-${orderIndex}`);
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  };

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 p-3.5 bg-muted/30 border border-border/70 rounded-2xl shadow-2xs",
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-sm font-semibold text-foreground/85 mr-1 flex items-center gap-1.5 select-none shrink-0">
          <Compass className="size-4 text-primary" />
          <span>Nhảy tới câu:</span>
        </span>

        {sortedSentences.map((s) => {
          const isActive = activeOrderIndex === s.orderIndex;
          const tooltip = `Câu ${s.orderIndex}${
            s.vietnameseText ? `: ${s.vietnameseText.slice(0, 45)}...` : ""
          }`;

          return (
            <button
              key={s.orderIndex}
              type="button"
              onClick={() => handleClick(s.orderIndex)}
              title={tooltip}
              className={cn(
                "size-8.5 rounded-lg text-xs md:text-sm font-semibold transition-all select-none flex items-center justify-center cursor-pointer",
                isActive
                  ? "bg-primary text-primary-foreground shadow-xs ring-2 ring-primary ring-offset-1 ring-offset-background font-bold scale-110"
                  : "bg-background text-foreground/80 border border-border/70 hover:border-primary/50 hover:bg-primary/5 hover:text-primary"
              )}
            >
              {s.orderIndex}
            </button>
          );
        })}
      </div>

      <span className="text-xs md:text-sm text-muted-foreground ml-auto shrink-0 select-none font-medium">
        Tổng cộng <strong className="text-foreground">{sortedSentences.length}</strong> câu
      </span>
    </div>
  );
}
