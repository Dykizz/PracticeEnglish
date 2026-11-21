"use client";

import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { SrsRating, UserVocabProgressDto } from "@/types/deck";
import { getRatingPreviews } from "@/lib/sm2-algorithm";

interface RatingToolbarProps {
  isFlipped: boolean;
  progress: UserVocabProgressDto;
  onFlip: () => void;
  onRate: (rating: SrsRating) => void;
  isReviewMode?: boolean;
}

export function RatingToolbar({
  isFlipped,
  progress,
  onFlip,
  onRate,
  isReviewMode = false,
}: RatingToolbarProps) {
  if (!isFlipped) {
    return (
      <div className="max-w-2xl mx-auto w-full pt-0.5">
        <Button
          size="lg"
          onClick={onFlip}
          className="w-full h-10 text-sm sm:text-base font-bold shadow-md hover:shadow-lg transition-all gap-3 rounded-xl cursor-pointer"
        >
          <span>Lật thẻ xem đáp án</span>
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-xs font-mono bg-primary-foreground/20 text-primary-foreground rounded-md border border-primary-foreground/30">
            Space
          </kbd>
        </Button>
      </div>
    );
  }

  if (isReviewMode) {
    return (
      <div className="max-w-2xl mx-auto w-full space-y-1.5 pt-0.5">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onRate(SrsRating.Again)}
            className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold text-sm shadow-xs transition-all cursor-pointer hover:-translate-y-0.5"
          >
            <X className="size-4" />
            <span>Chưa nhớ (Xem lại)</span>
            <kbd className="hidden sm:inline-block px-1.5 py-0.2 text-[10px] font-mono bg-rose-500/20 rounded border border-rose-500/30">
              1
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => onRate(SrsRating.Good)}
            className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold text-sm shadow-xs transition-all cursor-pointer hover:-translate-y-0.5"
          >
            <Check className="size-4" />
            <span>Đã nhớ</span>
            <kbd className="hidden sm:inline-block px-1.5 py-0.2 text-[10px] font-mono bg-emerald-500/20 rounded border border-emerald-500/30">
              2
            </kbd>
          </button>
        </div>

        <p className="hidden sm:block text-center text-[10px] text-muted-foreground font-medium">
          Nhấn phím <strong>1</strong> (Chưa nhớ) hoặc <strong>2</strong> (Đã nhớ) trên bàn phím
        </p>
      </div>
    );
  }

  const previews = getRatingPreviews(progress);

  return (
    <div className="max-w-2xl mx-auto w-full space-y-1.5 pt-0.5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
        {previews.map((p) => (
          <button
            key={p.rating}
            type="button"
            onClick={() => onRate(p.rating)}
            className={cn(
              "group flex flex-col items-center justify-center p-2 sm:p-2.5 rounded-xl border border-border/80 bg-card hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 cursor-pointer",
              p.colorClass
            )}
          >
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="font-extrabold text-xs sm:text-sm">{p.label}</span>
              <kbd className="hidden sm:inline-block px-1.5 py-0.2 text-[9px] font-mono bg-muted rounded border border-border text-muted-foreground group-hover:border-current">
                {p.rating}
              </kbd>
            </div>

            <span className="text-[11px] font-semibold opacity-90">
              {p.intervalText}
            </span>
          </button>
        ))}
      </div>

      <p className="hidden sm:block text-center text-[10px] text-muted-foreground font-medium">
        Nhấn phím số <strong>1, 2, 3, 4</strong> trên bàn phím để đánh giá nhanh
      </p>
    </div>
  );
}
