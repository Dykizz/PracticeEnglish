"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";

interface LetterCellGridProps {
  targetWord: string;
  typedValue: string;
  hasSubmitted: boolean;
  onClick: () => void;
}

export function LetterCellGrid({
  targetWord,
  typedValue,
  hasSubmitted,
  onClick,
}: LetterCellGridProps) {
  const words = useMemo(() => targetWord.split(" "), [targetWord]);
  const typedChars = useMemo(() => typedValue.split(""), [typedValue]);
  const activeIndex = typedChars.length;

  const maxWordLength = useMemo(() => {
    return Math.max(...words.map((w) => w.length), 0);
  }, [words]);

  const sizeConfig = useMemo(() => {
    if (maxWordLength <= 6) {
      return { boxSize: "size-10 sm:size-13 text-lg sm:text-2xl rounded-xl", gap: "gap-1.5 sm:gap-2" };
    }
    if (maxWordLength <= 9) {
      return { boxSize: "size-8.5 sm:size-11 text-base sm:text-xl rounded-lg sm:rounded-xl", gap: "gap-1 sm:gap-1.5" };
    }
    if (maxWordLength <= 12) {
      return { boxSize: "size-7 sm:size-8.5 md:size-9.5 text-xs sm:text-base font-bold rounded-lg sm:rounded-xl", gap: "gap-1 sm:gap-1.5" };
    }
    return { boxSize: "size-6 sm:size-7.5 md:size-8 text-xs sm:text-sm font-bold rounded-md sm:rounded-lg", gap: "gap-0.5 sm:gap-1" };
  }, [maxWordLength]);

  const wordOffsets = useMemo(() => {
    return words.reduce<number[]>((acc, _, idx) => {
      acc.push(idx === 0 ? 0 : acc[idx - 1] + words[idx - 1].length);
      return acc;
    }, []);
  }, [words]);

  return (
    <div
      onClick={onClick}
      className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 py-3 cursor-text select-none max-w-full overflow-hidden"
    >
      {words.map((word, wordIndex) => {
        const letters = word.split("");
        const baseOffset = wordOffsets[wordIndex];

        return (
          <div
            key={wordIndex}
            className={cn("flex flex-wrap items-center justify-center max-w-full", sizeConfig.gap)}
          >
            {letters.map((targetLetter, letterIndex) => {
              const currentIndex = baseOffset + letterIndex;

              const typedLetter = typedChars[currentIndex] || "";
              const isActive = !hasSubmitted && currentIndex === activeIndex;
              const isFilled = !!typedLetter;

              const isCorrectLetter =
                isFilled &&
                typedLetter.toLowerCase() === targetLetter.toLowerCase();

              let cellStyle = "border-border/80 bg-card text-foreground";

              if (hasSubmitted) {
                if (isCorrectLetter) {
                  cellStyle =
                    "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold scale-102";
                } else {
                  cellStyle =
                    "border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-400 font-bold";
                }
              } else if (isFilled) {
                if (isCorrectLetter) {
                  cellStyle =
                    "border-emerald-500/80 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold shadow-xs scale-102 animate-in zoom-in-95 duration-100";
                } else {
                  cellStyle =
                    "border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-400 font-bold shadow-xs animate-in shake duration-200";
                }
              } else if (isActive) {
                cellStyle =
                  "border-primary ring-2 ring-primary/40 bg-primary/5 text-primary scale-105 shadow-xs animate-pulse";
              }

              return (
                <div
                  key={letterIndex}
                  className={cn(
                    "border-2 flex items-center justify-center font-mono font-bold uppercase transition-all duration-150 shrink-0",
                    sizeConfig.boxSize,
                    cellStyle
                  )}
                >
                  {hasSubmitted && !isCorrectLetter ? (
                    <div className="flex flex-col items-center leading-none">
                      <span className="text-[10px] text-rose-500 line-through opacity-80">
                        {typedLetter || "·"}
                      </span>
                      <span className="text-emerald-500 text-sm sm:text-base font-bold">
                        {targetLetter}
                      </span>
                    </div>
                  ) : (
                    <span>{typedLetter}</span>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
