"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { Volume2, CheckCircle2, XCircle, ArrowRight, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LevelBadge } from "@/components/common/LevelBadge";
import { SrsRating, StudyCardDto } from "@/types/deck";
import { VocabularyDto } from "@/types/context-article";
import { generateQuizOptions } from "@/lib/quiz-generator";
import { getPartOfSpeechLabel } from "@/lib/vocabulary-json-helpers";

interface QuizPracticeModeProps {
  card: StudyCardDto;
  allVocabularies?: VocabularyDto[];
  onRate: (rating: SrsRating) => void;
  onPlayAudio: () => void;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];

export function QuizPracticeMode({
  card,
  allVocabularies = [],
  onRate,
  onPlayAudio,
}: QuizPracticeModeProps) {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  const options = useMemo(() => {
    return generateQuizOptions(card.vocabulary, allVocabularies);
  }, [card.vocabulary, allVocabularies]);

  const hasAnswered = selectedOptionId !== null;
  const selectedOption = options.find((o) => o.id === selectedOptionId);
  const isCorrect = selectedOption?.isCorrect ?? false;

  const handleSelectOption = useCallback((optionId: string) => {
    if (hasAnswered) return;
    setSelectedOptionId(optionId);
  }, [hasAnswered]);

  const handleContinue = useCallback(() => {
    if (!hasAnswered) return;
    const rating: SrsRating = isCorrect ? SrsRating.Good : SrsRating.Again;
    setSelectedOptionId(null);
    onRate(rating);
  }, [hasAnswered, isCorrect, onRate]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (hasAnswered) {
        if (e.key === "Enter" || e.code === "Space") {
          e.preventDefault();
          handleContinue();
        }
        return;
      }

      if (e.key === "1" || e.key.toLowerCase() === "a") handleSelectOption(options[0]?.id);
      if (e.key === "2" || e.key.toLowerCase() === "b") handleSelectOption(options[1]?.id);
      if (e.key === "3" || e.key.toLowerCase() === "c") handleSelectOption(options[2]?.id);
      if (e.key === "4" || e.key.toLowerCase() === "d") handleSelectOption(options[3]?.id);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hasAnswered, options, handleSelectOption, handleContinue]);

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="relative p-6 sm:p-8 rounded-3xl border-2 border-border/80 bg-card shadow-lg backdrop-blur-md space-y-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs font-semibold px-2 py-0.5 rounded-md">
              {getPartOfSpeechLabel(card.vocabulary.partOfSpeech)}
            </Badge>
            <LevelBadge level={card.vocabulary.cefrLevel} className="rounded-lg" />
          </div>

          <span className="text-xs font-semibold text-muted-foreground">
            Chọn nghĩa tiếng Việt đúng
          </span>
        </div>

        <div className="text-center space-y-2 py-2">
          <div className="inline-flex items-center gap-3 justify-center max-w-full">
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground font-heading break-words">
              {card.vocabulary.word}
            </h2>
            <button
              type="button"
              onClick={onPlayAudio}
              className="size-9 rounded-full bg-primary/10 hover:bg-primary/20 text-primary flex items-center justify-center transition-all cursor-pointer hover:scale-110 active:scale-95 shrink-0"
              title="Phát âm"
            >
              <Volume2 className="size-4" />
            </button>
          </div>
          {card.vocabulary.phonetic && (
            <p className="text-sm font-mono text-muted-foreground">
              {card.vocabulary.phonetic}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 pt-2">
          {options.map((opt, idx) => {
            const letter = OPTION_LETTERS[idx];
            const isSelected = selectedOptionId === opt.id;

            let stateClass = "border-border/80 hover:border-primary/50 hover:bg-muted/40 text-foreground";
            if (hasAnswered) {
              if (opt.isCorrect) {
                stateClass = "border-emerald-500/80 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold shadow-xs";
              } else if (isSelected && !opt.isCorrect) {
                stateClass = "border-rose-500/80 bg-rose-500/15 text-rose-600 dark:text-rose-400 font-bold";
              } else {
                stateClass = "opacity-50 border-border/40 text-muted-foreground";
              }
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={hasAnswered}
                onClick={() => handleSelectOption(opt.id)}
                className={cn(
                  "flex items-center justify-between p-3.5 sm:p-4 rounded-2xl border-2 text-left text-sm sm:text-base font-medium transition-all duration-200 cursor-pointer",
                  stateClass
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="size-7 rounded-xl bg-muted/80 border border-border flex items-center justify-center text-xs font-bold font-mono shrink-0">
                    {letter}
                  </span>
                  <span className="break-words min-w-0">{opt.text}</span>
                </div>

                {hasAnswered && opt.isCorrect && (
                  <CheckCircle2 className="size-5 text-emerald-500 shrink-0" />
                )}
                {hasAnswered && isSelected && !opt.isCorrect && (
                  <XCircle className="size-5 text-rose-500 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {hasAnswered && (
          <div className="space-y-3 pt-3 border-t border-border/60 animate-in fade-in-0 duration-200">
            {isCorrect ? (
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-500">
                <CheckCircle2 className="size-5" />
                <span>Chính xác! Bạn đã ghi nhớ từ này rất tốt.</span>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-rose-500">
                  <XCircle className="size-5" />
                  <span>Chưa chính xác! Thẻ sẽ được lặp lại vào cuối phiên.</span>
                </div>
                {card.vocabulary.mnemonic && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2">
                    <Lightbulb className="size-4 shrink-0 text-amber-500 mt-0.5" />
                    <span><strong>Mẹo nhớ:</strong> {card.vocabulary.mnemonic}</span>
                  </div>
                )}
              </div>
            )}

            <Button
              size="lg"
              onClick={handleContinue}
              className="w-full h-12 text-sm sm:text-base font-bold gap-2 rounded-2xl shadow-md cursor-pointer"
            >
              <span>Tiếp tục từ tiếp theo</span>
              <ArrowRight className="size-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

