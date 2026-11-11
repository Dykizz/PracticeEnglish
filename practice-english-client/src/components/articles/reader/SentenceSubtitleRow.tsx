"use client";

import { Volume2 } from "lucide-react";
import { VocabularyItem } from "@/types/vocabulary";
import { ArticleSentenceDto } from "@/types/article";
import { ReaderThemeStyle } from "./reader-theme";
import { HighlightedReadingText } from "./HighlightedReadingText";
import { cn } from "@/lib/utils";

interface SentenceSubtitleRowProps {
  sentence: ArticleSentenceDto;
  isHighlighted: boolean;
  isSentPlaying: boolean;
  themeStyle: ReaderThemeStyle;
  fontSizeClass: string;
  vocabularyList: VocabularyItem[];
  activeVocabId: string | null;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onPlayAudio: () => void;
  onSelectVocab: (id: string) => void;
  onLookupWord?: (word: string, rect: DOMRect) => void;
}

export function SentenceSubtitleRow({
  sentence,
  isHighlighted,
  isSentPlaying,
  themeStyle,
  fontSizeClass,
  vocabularyList,
  activeVocabId,
  onMouseEnter,
  onMouseLeave,
  onPlayAudio,
  onSelectVocab,
  onLookupWord,
}: SentenceSubtitleRowProps) {
  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={cn(
        "relative py-2 sm:py-2.5 px-3 sm:px-3.5 rounded-xl transition-all duration-150 group/line",
        isHighlighted
          ? themeStyle.sentenceActiveClass
          : themeStyle.sentenceHoverClass
      )}
    >
      {/* Dòng tiếng Anh */}
      <div className="flex items-start justify-between gap-3">
        <div
          className={cn(
            "font-normal tracking-wide flex-1",
            themeStyle.textEnClass,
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
            lookupWordHoverClass={themeStyle.lookupWordHoverClass}
            onSelectVocab={onSelectVocab}
            onLookupWord={onLookupWord}
          />
        </div>

        {/* Nút nghe audio câu (khi câu có file âm thanh) */}
        {sentence.audioUrl && (
          <div className="shrink-0 pt-0.5">
            <button
              type="button"
              onClick={onPlayAudio}
              title={isSentPlaying ? "Dừng phát âm" : "Nghe phát âm câu này"}
              className={cn(
                "size-6.5 rounded-md flex items-center justify-center transition-all cursor-pointer",
                isSentPlaying
                  ? themeStyle.audioBtnActive
                  : cn("opacity-0 group-hover/line:opacity-100", themeStyle.audioBtnHover)
              )}
            >
              <Volume2 className={cn("size-3.5", isSentPlaying && "animate-pulse")} />
            </button>
          </div>
        )}
      </div>

      {/* Dòng phụ đề tiếng Việt */}
      <div
        className={cn(
          "mt-1 sm:mt-1.5 text-xs sm:text-sm font-normal leading-relaxed pl-3 italic ml-0.5",
          themeStyle.subtitleBorderClass,
          themeStyle.textViClass
        )}
      >
        {sentence.vietnameseText}
      </div>
    </div>
  );
}

