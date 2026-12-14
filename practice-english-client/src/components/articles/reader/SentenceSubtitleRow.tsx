"use client";

import { Volume2 } from "lucide-react";
import { VocabularyItem } from "@/types/vocabulary";
import { ArticleSentenceDto } from "@/types/article";
import { HighlightedReadingText } from "./HighlightedReadingText";
import { cn } from "@/lib/utils";

interface SentenceSubtitleRowProps {
  sentence: ArticleSentenceDto;
  isHighlighted: boolean;
  isSentPlaying: boolean;
  fontSizeClass: string;
  vocabularyList: VocabularyItem[];
  activeVocabId: string | null;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onPlayAudio: () => void;
  onSelectVocab: (id: string) => void;
  onLookupWord?: (
    word: string,
    rect: DOMRect,
    contextSentence?: string
  ) => void;
}

export function SentenceSubtitleRow({
  sentence,
  isHighlighted,
  isSentPlaying,
  fontSizeClass,
  vocabularyList,
  activeVocabId,
  onMouseEnter,
  onMouseLeave,
  onPlayAudio,
  onSelectVocab,
  onLookupWord,
}: SentenceSubtitleRowProps) {
  const canSpeak = Boolean(sentence.audioUrl || sentence.englishText?.trim());

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={cn(
        "relative py-2 sm:py-2.5 px-2.5 sm:px-3.5 rounded-xl transition-all duration-150 group/line",
        isHighlighted
          ? "bg-primary/8 ring-1 ring-primary/20"
          : "hover:bg-muted/40"
      )}
    >
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <div
          data-sentence-en="true"
          className={cn(
            "font-normal tracking-wide flex-1 text-foreground",
            fontSizeClass
          )}
        >
          <HighlightedReadingText
            rawText={sentence.englishText || ""}
            vocabularyList={
              sentence.vocabularies && sentence.vocabularies.length > 0
                ? [...sentence.vocabularies, ...vocabularyList]
                : vocabularyList
            }
            activeVocabId={activeVocabId}
            onSelectVocab={onSelectVocab}
            onLookupWord={onLookupWord}
          />
        </div>

        {canSpeak && (
          <div className="shrink-0">
            <button
              type="button"
              onClick={onPlayAudio}
              title={isSentPlaying ? "Dừng phát âm" : "Nghe phát âm câu này"}
              aria-label={isSentPlaying ? "Dừng phát âm" : "Nghe phát âm câu này"}
              className={cn(
                "size-8 sm:size-7 rounded-lg flex items-center justify-center transition-all cursor-pointer",
                isSentPlaying
                  ? "bg-primary text-primary-foreground shadow-xs opacity-100"
                  : "opacity-75 sm:opacity-0 sm:group-hover/line:opacity-100 text-muted-foreground hover:bg-primary/10 hover:text-primary"
              )}
            >
              <Volume2
                className={cn("size-3.5", isSentPlaying && "animate-pulse")}
              />
            </button>
          </div>
        )}
      </div>

      {sentence.vietnameseText && (
        <div className="mt-1 sm:mt-1.5 text-xs sm:text-sm font-normal leading-relaxed pl-3 italic ml-0.5 border-l-2 border-primary/30 text-muted-foreground">
          {sentence.vietnameseText}
        </div>
      )}
    </div>
  );
}
