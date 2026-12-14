"use client";

import { Fragment, useState } from "react";
import { Volume2, VolumeX, Languages } from "lucide-react";
import { VocabularyItem } from "@/types/vocabulary";
import {
  ArticleParagraph,
  ArticleSentenceDto,
  BilingualMode,
} from "@/types/article";
import { HighlightedReadingText } from "./HighlightedReadingText";
import { SentenceSubtitleRow } from "./SentenceSubtitleRow";
import { cn } from "@/lib/utils";

interface ReadingParagraphSectionProps {
  paragraph: ArticleParagraph;
  index: number;
  bilingualMode: BilingualMode;
  fontSizeClass: string;
  playingSentenceId: string | null;
  playingParagraphId: string | null;
  hoveredSentenceId: string | null;
  vocabularyList: VocabularyItem[];
  activeVocabId: string | null;
  onHoverSentence: (id: string | null) => void;
  onPlaySentenceAudio: (
    sentenceId: string,
    audioUrl?: string | null,
    englishText?: string
  ) => void;
  onPlayParagraphAudio: (
    paragraphId: string,
    sentences: ArticleSentenceDto[]
  ) => void;
  onSelectVocab: (id: string) => void;
  onLookupWord?: (
    word: string,
    rect: DOMRect,
    contextSentence?: string
  ) => void;
}

export function ReadingParagraphSection({
  paragraph,
  index,
  bilingualMode,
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
  const [revealedSentenceIds, setRevealedSentenceIds] = useState<Set<string>>(
    () => new Set()
  );

  const isParagraphPlaying = playingParagraphId === paragraph.id;
  const hasPlayableSentences = paragraph.sentences?.some((s) =>
    Boolean(s.audioUrl || s.englishText?.trim())
  );

  const toggleSentenceTranslation = (sentenceId: string) => {
    setRevealedSentenceIds((prev) => {
      const next = new Set(prev);
      if (next.has(sentenceId)) {
        next.delete(sentenceId);
      } else {
        next.add(sentenceId);
      }
      return next;
    });
  };

  return (
    <section className="relative group/para">
      {/* Thanh phân chia đoạn & nút nghe cả đoạn */}
      <div className="flex items-center justify-between mb-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-heading font-bold text-xs uppercase tracking-wider text-primary/90">
            Đoạn {index + 1}
          </span>
          <div className="w-12 h-[1px] bg-border" />
        </div>

        {hasPlayableSentences && (
          <button
            type="button"
            onClick={() =>
              onPlayParagraphAudio(paragraph.id, paragraph.sentences)
            }
            title={
              isParagraphPlaying
                ? "Dừng đọc đoạn này"
                : "Nghe toàn bộ đoạn văn này"
            }
            className={cn(
              "flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer",
              isParagraphPlaying
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-primary hover:bg-primary/10"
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

      {/* CHẾ ĐỘ 1: SONG NGỮ */}
      {bilingualMode === "bilingual" && (
        <div className="space-y-1.5 sm:space-y-2">
          {paragraph.sentences.map((sent) => (
            <SentenceSubtitleRow
              key={sent.id}
              sentence={sent}
              isHighlighted={
                hoveredSentenceId === sent.id || playingSentenceId === sent.id
              }
              isSentPlaying={playingSentenceId === sent.id}
              fontSizeClass={fontSizeClass}
              vocabularyList={vocabularyList}
              activeVocabId={activeVocabId}
              onMouseEnter={() => onHoverSentence(sent.id)}
              onMouseLeave={() => onHoverSentence(null)}
              onPlayAudio={() =>
                onPlaySentenceAudio(sent.id, sent.audioUrl, sent.englishText)
              }
              onSelectVocab={onSelectVocab}
              onLookupWord={onLookupWord}
            />
          ))}
        </div>
      )}

      {/* CHẾ ĐỘ 2: TIẾNG ANH LIỀN MẠCH (có highlight theo câu đang phát & xem nhanh nghĩa ngay sau từng câu) */}
      {bilingualMode === "english-only" && (
        <div
          className={cn(
            "font-normal tracking-wide leading-relaxed text-foreground",
            fontSizeClass
          )}
        >
          {paragraph.sentences.map((sent, sIdx) => {
            const isPlaying = playingSentenceId === sent.id;
            const isRevealed = revealedSentenceIds.has(sent.id);
            const hasVi = Boolean(sent.vietnameseText?.trim());

            return (
              <Fragment key={sent.id}>
                <span
                  data-sentence-en="true"
                  className={cn(
                    "rounded px-0.5 transition-colors box-decoration-clone",
                    isPlaying && "bg-primary/15 ring-1 ring-primary/25",
                    isRevealed && !isPlaying && "bg-muted/60"
                  )}
                >
                  <HighlightedReadingText
                    rawText={sent.englishText || ""}
                    vocabularyList={
                      sent.vocabularies && sent.vocabularies.length > 0
                        ? [...sent.vocabularies, ...vocabularyList]
                        : vocabularyList
                    }
                    activeVocabId={activeVocabId}
                    onSelectVocab={onSelectVocab}
                    onLookupWord={onLookupWord}
                  />
                </span>
                {hasVi && (
                  <button
                    type="button"
                    onClick={() => toggleSentenceTranslation(sent.id)}
                    title={isRevealed ? "Ẩn bản dịch câu này" : "Xem nhanh nghĩa câu này"}
                    aria-label={isRevealed ? "Ẩn bản dịch" : "Xem nhanh nghĩa"}
                    className={cn(
                      "inline-flex items-center justify-center align-middle mx-1 p-1 rounded-md transition-colors cursor-pointer",
                      isRevealed
                        ? "bg-primary/15 text-primary"
                        : "text-muted-foreground/50 hover:text-primary hover:bg-primary/10"
                    )}
                  >
                    <Languages className="size-3.5" />
                  </button>
                )}
                {isRevealed && hasVi ? (
                  <div className="my-2 pl-3 py-0.5 border-l-2 border-primary/35 text-xs sm:text-sm text-muted-foreground italic leading-relaxed">
                    {sent.vietnameseText}
                  </div>
                ) : sIdx < paragraph.sentences.length - 1 ? (
                  " "
                ) : null}
              </Fragment>
            );
          })}
        </div>
      )}
    </section>
  );
}
