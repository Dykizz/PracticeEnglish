"use client";

import React, { useMemo } from "react";
import { VocabularyItem } from "@/types/vocabulary";
import { escapeRegExp } from "@/lib/text-cleaning";
import { WordHighlight } from "../lookup/WordHighlight";
import { cn } from "@/lib/utils";

interface HighlightedReadingTextProps {
  rawText: string;
  vocabularyList: VocabularyItem[];
  activeVocabId: string | null;
  lookupWordHoverClass?: string;
  onSelectVocab: (id: string) => void;
  onLookupWord?: (word: string, rect: DOMRect, contextSentence?: string) => void;
}

export function HighlightedReadingText({
  rawText,
  vocabularyList,
  activeVocabId,
  lookupWordHoverClass = "hover:bg-primary/10 hover:text-primary",
  onSelectVocab,
  onLookupWord,
}: HighlightedReadingTextProps) {
  // Biên dịch trước biểu thức chính quy cho từ vựng mục tiêu, tránh biên dịch lại mỗi lần render
  const { sortedVocabs, pattern } = useMemo(() => {
    const validVocabs = (vocabularyList || []).filter((v) =>
      Boolean(v.word && v.word.trim())
    );
    if (validVocabs.length === 0) {
      return { sortedVocabs: [], pattern: null };
    }
    const sorted = [...validVocabs].sort(
      (a, b) => b.word.length - a.word.length
    );
    const escapedWords = sorted.map((v) => escapeRegExp(v.word.trim()));
    const regex = new RegExp(`\\b(${escapedWords.join("|")})\\b`, "gi");
    return { sortedVocabs: sorted, pattern: regex };
  }, [vocabularyList]);

  // Hàm render các từ thông thường có thể click tra từ điển (hỗ trợ cả từ 1 ký tự và dấu nháy cong '’)
  const renderClickableTokens = (textPart: string) => {
    const wordsAndPunct = textPart.split(/(\b[A-Za-z'’-]+\b)/g);
    return wordsAndPunct.map((tok, tokIdx) => {
      if (/^[A-Za-z'’-]+$/.test(tok)) {
        return (
          <span
            key={tokIdx}
            role="button"
            tabIndex={0}
            onClick={(e) => {
              const sel = window.getSelection();
              if (sel && !sel.isCollapsed) return;
              e.stopPropagation();
              const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
              onLookupWord?.(tok, rect, rawText);
            }}
            title="Nhấp để tra từ này"
            className={cn(
              "cursor-pointer rounded-xs transition-colors duration-150 inline select-text hover:underline decoration-primary/40 underline-offset-2",
              lookupWordHoverClass
            )}
          >
            {tok}
          </span>
        );
      }
      return <React.Fragment key={tokIdx}>{tok}</React.Fragment>;
    });
  };

  if (!pattern || sortedVocabs.length === 0) {
    return <>{renderClickableTokens(rawText)}</>;
  }

  const parts = rawText.split(pattern);

  return (
    <>
      {parts.map((part, index) => {
        const matchedVocab = sortedVocabs.find(
          (v) => v.word.toLowerCase() === part.toLowerCase()
        );

        if (matchedVocab) {
          return (
            <WordHighlight
              key={`${matchedVocab.id}-${index}`}
              wordText={part}
              vocab={matchedVocab}
              isActive={activeVocabId === matchedVocab.id}
              onSelectWord={onSelectVocab}
            />
          );
        }

        return <span key={index}>{renderClickableTokens(part)}</span>;
      })}
    </>
  );
}
