"use client";

import { Volume2, VolumeX } from "lucide-react";
import { VocabularyItem } from "@/types/vocabulary";
import {
  ArticleParagraph,
  ArticleSentenceDto,
  BilingualMode,
} from "@/types/article";
import { ReaderThemeStyle } from "./reader-theme";
import { HighlightedReadingText } from "./HighlightedReadingText";
import { SentenceSubtitleRow } from "./SentenceSubtitleRow";
import { cn } from "@/lib/utils";

interface ReadingParagraphSectionProps {
  paragraph: ArticleParagraph;
  index: number;
  bilingualMode: BilingualMode;
  themeStyle: ReaderThemeStyle;
  fontSizeClass: string;
  playingSentenceId: string | null;
  playingParagraphId: string | null;
  hoveredSentenceId: string | null;
  vocabularyList: VocabularyItem[];
  activeVocabId: string | null;
  onHoverSentence: (id: string | null) => void;
  onPlaySentenceAudio: (sentenceId: string, audioUrl?: string | null) => void;
  onPlayParagraphAudio: (paragraphId: string, sentences: ArticleSentenceDto[]) => void;
  onSelectVocab: (id: string) => void;
  onLookupWord?: (word: string, rect: DOMRect) => void;
}

export function ReadingParagraphSection({
  paragraph,
  index,
  bilingualMode,
  themeStyle,
  fontSizeClass,
  playingSentenceId,
  playingParagraphId,
  hoveredSentenceId,
  vocabularyList,
  activeVocabId,
  onHoverSentence,
  onPlaySentenceAudio,
  onPlayParagraphAudio,
  onSelectVocab,
  onLookupWord,
}: ReadingParagraphSectionProps) {
  const isParagraphPlaying = playingParagraphId === paragraph.id;
  const hasAudio = paragraph.sentences?.some((s) => Boolean(s.audioUrl));

  return (
    <section className="relative group/para">
      {/* Thanh phân chia đoạn & nút nghe cả đoạn */}
      <div className="flex items-center justify-between mb-3 text-xs opacity-85">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "font-heading font-bold text-xs uppercase tracking-wider",
              themeStyle.paragraphBadgeClass
            )}
          >
            Đoạn {index + 1}
          </span>
          <div className={cn("w-12 h-[1px]", themeStyle.sectionDividerClass)} />
        </div>

        {hasAudio && (
          <button
            type="button"
            onClick={() => onPlayParagraphAudio(paragraph.id, paragraph.sentences)}
            title={isParagraphPlaying ? "Dừng đọc đoạn này" : "Nghe toàn bộ đoạn văn này (AI Audio)"}
            className={cn(
              "flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-medium transition-all cursor-pointer",
              isParagraphPlaying
                ? themeStyle.audioBtnActive
                : themeStyle.audioBtnHover
            )}
          >
            {isParagraphPlaying ? (
              <>
                <VolumeX className="size-3.5" />
                <span>Dừng đoạn</span>
              </>
            ) : (
              <>
                <Volume2 className="size-3.5" />
                <span>Nghe cả đoạn</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* CHẾ ĐỘ 1: SONG NGỮ DÒNG PHỤ ĐỀ (Inline Subtitle) */}
      {bilingualMode === "bilingual" && (
        <div className="space-y-1.5 sm:space-y-2">
          {paragraph.sentences.map((sent) => (
            <SentenceSubtitleRow
              key={sent.id}
              sentence={sent}
              isHighlighted={
                hoveredSentenceId === sent.id ||
                playingSentenceId === sent.id
              }
              isSentPlaying={playingSentenceId === sent.id}
              themeStyle={themeStyle}
              fontSizeClass={fontSizeClass}
              vocabularyList={vocabularyList}
              activeVocabId={activeVocabId}
              onMouseEnter={() => onHoverSentence(sent.id)}
              onMouseLeave={() => onHoverSentence(null)}
              onPlayAudio={() => onPlaySentenceAudio(sent.id, sent.audioUrl)}
              onSelectVocab={onSelectVocab}
              onLookupWord={onLookupWord}
            />
          ))}
        </div>
      )}

      {/* CHẾ ĐỘ 2: 100% TIẾNG ANH (Immersion) */}
      {bilingualMode === "english-only" && (
        <div
          className={cn(
            "font-normal tracking-wide leading-relaxed space-y-3",
            themeStyle.textEnClass,
            fontSizeClass
          )}
        >
          <p>
            <HighlightedReadingText
              rawText={paragraph.englishText}
              vocabularyList={vocabularyList}
              activeVocabId={activeVocabId}
              lookupWordHoverClass={themeStyle.lookupWordHoverClass}
              onSelectVocab={onSelectVocab}
              onLookupWord={onLookupWord}
            />
          </p>
        </div>
      )}
    </section>
  );
}

