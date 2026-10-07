"use client";

import { VocabularyHint } from "@/types/practice";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface SentenceBreakdownItem {
  id: string;
  orderIndex: number;
  englishText: string;
  vietnameseText: string;
  vocabularyHints?: VocabularyHint[];
}

interface SentenceBreakdownProps {
  title?: string;
  sentences: SentenceBreakdownItem[];
  selectedSentenceIndex: number;
  onSelectSentence: (index: number) => void;
  onSelectVocab?: (vocab: VocabularyHint) => void;
}

export function SentenceBreakdown({
  title = "Bấm vào câu bất kỳ để xem ngữ pháp & từ vựng",
  sentences,
  selectedSentenceIndex,
  onSelectSentence,
  onSelectVocab,
}: SentenceBreakdownProps) {
  return (
    <Card className="rounded-2xl border-border/70 shadow-xs p-5 sm:p-7 space-y-4 bg-card">
      <div className="flex items-center justify-between border-b border-border/50 pb-3">
        <span className="text-sm md:text-base font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </span>
        <span className="text-sm md:text-base font-semibold text-primary">
          {sentences.length} câu
        </span>
      </div>

      <div className="space-y-3">
        {sentences.map((sentence) => {
          const isSelected = selectedSentenceIndex === sentence.orderIndex;

          return (
            <div
              key={sentence.id}
              onClick={() => onSelectSentence(sentence.orderIndex)}
              className={cn(
                "group relative rounded-xl p-4 transition-all duration-200 cursor-pointer border",
                isSelected
                  ? "border-primary bg-primary/5 shadow-xs ring-1 ring-primary/20"
                  : "border-transparent hover:border-border/80 hover:bg-muted/30"
              )}
            >
              <div className="flex items-start gap-3.5">
                <span
                  className={cn(
                    "inline-flex items-center justify-center size-7 rounded-full text-sm font-bold shrink-0 mt-0.5 transition-colors",
                    isSelected
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground group-hover:bg-primary/20 group-hover:text-primary"
                  )}
                >
                  {sentence.orderIndex}
                </span>

                <div className="flex-1 space-y-2">
                  <p
                    className={cn(
                      "text-base sm:text-lg leading-relaxed transition-colors whitespace-pre-wrap",
                      isSelected
                        ? "font-semibold text-foreground"
                        : "font-medium text-foreground/90 group-hover:text-foreground"
                    )}
                    style={{ tabSize: 4 }}
                  >
                    {sentence.englishText}
                  </p>

                  {isSelected && (
                    <p
                      className="text-sm md:text-base text-muted-foreground leading-relaxed pt-2 border-t border-primary/20 animate-in fade-in-50 duration-200 whitespace-pre-wrap"
                      style={{ tabSize: 4 }}
                    >
                      {sentence.vietnameseText}
                    </p>
                  )}

                  {sentence.vocabularyHints && sentence.vocabularyHints.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1.5">
                      {sentence.vocabularyHints.map((v, i) => (
                        <button
                          key={i}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectSentence(sentence.orderIndex);
                            onSelectVocab?.(v);
                          }}
                          className="inline-flex items-center gap-1.5 text-sm md:text-base px-3 py-1.5 rounded-lg bg-secondary/80 hover:bg-secondary text-secondary-foreground transition-colors cursor-pointer border border-border/40"
                        >
                          <span className="font-semibold text-primary">{v.word}</span>
                          <span className="text-sm text-muted-foreground">({v.meaning})</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
