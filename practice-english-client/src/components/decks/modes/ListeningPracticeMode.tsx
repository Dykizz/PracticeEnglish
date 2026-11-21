"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { Volume2, CheckCircle2, XCircle, ArrowRight, Headphones } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LevelBadge } from "@/components/common/LevelBadge";
import { SrsRating, StudyCardDto } from "@/types/deck";
import { VocabularyDto } from "@/types/vocabulary";
import { generateQuizOptions } from "@/lib/quiz-generator";
import { getPartOfSpeechLabel } from "@/lib/vocabulary-json-helpers";

interface ListeningPracticeModeProps {
  card: StudyCardDto;
  allVocabularies?: VocabularyDto[];
  onRate: (rating: SrsRating) => void;
  onPlayAudio: () => void;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];

export function ListeningPracticeMode({
  card,
  allVocabularies = [],
  onRate,
  onPlayAudio,
}: ListeningPracticeModeProps) {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  const options = useMemo(
    () => generateQuizOptions(card.vocabulary, allVocabularies),
    [card.vocabulary, allVocabularies]
  );

  const hasAnswered = selectedOptionId !== null;
  const selectedOption = options.find((o) => o.id === selectedOptionId);
  const isCorrect = selectedOption?.isCorrect ?? false;

  const handleSelectOption = useCallback((optionId: string) => {
    if (!hasAnswered) setSelectedOptionId(optionId);
  }, [hasAnswered]);

  const handleContinue = useCallback(() => {
    if (!hasAnswered) return;
    setSelectedOptionId(null);
    onRate(isCorrect ? SrsRating.Good : SrsRating.Again);
  }, [hasAnswered, isCorrect, onRate]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "r") {
        e.preventDefault();
        onPlayAudio();
        return;
      }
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
  }, [hasAnswered, options, handleSelectOption, handleContinue, onPlayAudio]);

  return (
    <div className="max-w-2xl mx-auto space-y-3">
      <div className="relative p-4 sm:p-5 rounded-3xl border-2 border-border/80 bg-card shadow-lg backdrop-blur-md space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs font-semibold px-2 py-0.5 rounded-md">
              {getPartOfSpeechLabel(card.vocabulary.partOfSpeech)}
            </Badge>
            <LevelBadge level={card.vocabulary.cefrLevel} size="sm" className="rounded-md" />
          </div>
          <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
            <Headphones className="size-3.5 text-primary" />
            <span>Luyện nghe phản xạ</span>
          </span>
        </div>

        <div className="text-center space-y-1.5 py-0.5">
          <button
            type="button"
            onClick={onPlayAudio}
            className="size-13 rounded-full bg-primary/10 hover:bg-primary/20 text-primary border-2 border-primary/30 flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 shadow-md mx-auto"
            title="Bấm để nghe lại (R)"
          >
            <Volume2 className="size-6" />
          </button>

          {hasAnswered ? (
            <div className="space-y-0.5 animate-in fade-in-0 duration-150">
              <h2 className="text-2xl font-black text-foreground font-heading">
                {card.vocabulary.word}
              </h2>
              {card.vocabulary.phonetic && (
                <p className="text-xs font-mono text-muted-foreground">{card.vocabulary.phonetic}</p>
              )}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              Nghe và chọn nghĩa tiếng Việt đúng
              <span className="hidden sm:inline">
                {" "}(Bấm phím <kbd className="px-1 py-0.2 rounded bg-muted border font-mono font-bold text-[10px]">R</kbd> để nghe lại)
              </span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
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
                  "flex items-center justify-between p-2.5 sm:p-3 rounded-xl border-2 text-left text-sm font-medium transition-all duration-200 cursor-pointer",
                  stateClass
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="size-6 rounded-lg bg-muted/80 border border-border flex items-center justify-center text-xs font-bold font-mono shrink-0">
                    {letter}
                  </span>
                  <span className="break-words min-w-0">{opt.text}</span>
                </div>
                {hasAnswered && opt.isCorrect && <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />}
                {hasAnswered && isSelected && !opt.isCorrect && <XCircle className="size-4 text-rose-500 shrink-0" />}
              </button>
            );
          })}
        </div>

        {hasAnswered && (
          <div className="space-y-2.5 pt-2 border-t border-border/60 animate-in fade-in-0 duration-200">
            <div className="text-xs font-bold">
              {isCorrect ? (
                <span className="text-emerald-500 flex items-center gap-1.5">
                  <CheckCircle2 className="size-4" />
                  <span>Nghe nhận diện chuẩn xác!</span>
                </span>
              ) : (
                <span className="text-rose-500 flex items-center gap-1.5">
                  <XCircle className="size-4" />
                  <span>Chưa chính xác! Thẻ sẽ lặp lại vào cuối phiên.</span>
                </span>
              )}
            </div>
            <Button
              size="lg"
              onClick={handleContinue}
              className="w-full h-10 text-sm font-bold gap-2 rounded-xl shadow-md cursor-pointer"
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
