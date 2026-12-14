"use client";

import React, { useState, useRef, useEffect } from "react";
import { VocabularyItem } from "@/types/vocabulary";
import { Volume2 } from "lucide-react";
import { speakWord } from "@/lib/speech";
import { cn } from "@/lib/utils";
import { getCefrBadgeStyle, getPartOfSpeechLabel } from "@/lib/vocabulary-json-helpers";
import { useWordLookup } from "@/hooks/useDictionary";

interface WordHighlightProps {
  wordText: string;
  vocab: VocabularyItem;
  isActive?: boolean;
  onSelectWord?: (vocabId: string) => void;
}

export function WordHighlight({
  wordText,
  vocab,
  isActive = false,
  onSelectWord,
}: WordHighlightProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlayingSound, setIsPlayingSound] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLSpanElement>(null);

  // Nếu bài học chưa lưu sẵn định nghĩa tiếng Anh, tự động nạp từ điển khi mở popup
  const shouldLookup = isOpen && !vocab.englishDefinition;
  const { data: lookupData } = useWordLookup(shouldLookup ? vocab.word : undefined);

  const effectivePhonetic = vocab.phonetic || lookupData?.phonetic;
  const effectiveViMeaning = vocab.vietnameseMeaning || lookupData?.vietnameseMeaning;
  const effectiveEnDef = vocab.englishDefinition || lookupData?.englishDefinition;

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setIsOpen(true);
    }, 120);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 200);
  };

  const handlePlayAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPlayingSound(true);
    speakWord(vocab.word).finally(() => {
      setIsPlayingSound(false);
    });
  };

  const handleClickWord = (e: React.MouseEvent) => {
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed) return;
    e.stopPropagation();
    onSelectWord?.(vocab.id);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <span
      ref={containerRef}
      className="relative inline"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Vùng từ vựng trong văn bản */}
      <span
        role="button"
        tabIndex={0}
        onClick={handleClickWord}
        className={cn(
          "inline font-semibold cursor-pointer transition-all duration-150 rounded px-1 py-0.5",
          "border-b-2 decoration-clone",
          isActive
            ? "bg-amber-400/20 text-amber-950 dark:text-amber-200 border-amber-500 shadow-2xs ring-2 ring-amber-400/30"
            : "text-primary border-primary/60 hover:bg-primary/10 hover:border-primary"
        )}
      >
        {wordText}
      </span>

      {/* Thẻ xem nhanh thông tin khi di chuột */}
      {isOpen && (
        <span
          role="dialog"
          aria-label={vocab.word}
          className={cn(
            "absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-72 sm:w-80",
            "p-3.5 rounded-2xl bg-card/95 backdrop-blur-md shadow-xl border border-border/80 text-card-foreground text-left",
            "animate-in fade-in-0 zoom-in-95 duration-150 origin-bottom select-none cursor-default font-sans not-italic font-normal block"
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Tiêu đề & phát âm */}
          <span className="flex items-start justify-between gap-2 pb-2 border-b border-border/60">
            <span>
              <span className="flex items-center gap-2 flex-wrap">
                <span className="font-heading font-bold text-base text-foreground tracking-tight">
                  {vocab.word}
                </span>
                <span
                  className={cn(
                    "px-1.5 py-0.2 text-[10px] font-bold rounded-md border",
                    getCefrBadgeStyle(vocab.cefrLevel)
                  )}
                >
                  {vocab.cefrLevel}
                </span>
                <span className="text-[11px] font-medium text-muted-foreground italic">
                  ({getPartOfSpeechLabel(vocab.partOfSpeech)})
                </span>
              </span>
              {effectivePhonetic && (
                <span className="text-xs text-muted-foreground font-mono tracking-wide mt-0.5 block">
                  {effectivePhonetic}
                </span>
              )}
            </span>

            {/* Nút phát âm */}
            <span className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handlePlayAudio}
                title="Phát âm từ vựng"
                className={cn(
                  "size-8 rounded-xl flex items-center justify-center transition-all cursor-pointer",
                  isPlayingSound
                    ? "bg-primary text-primary-foreground scale-110 shadow-sm"
                    : "bg-muted hover:bg-primary/15 hover:text-primary text-muted-foreground"
                )}
              >
                <Volume2 className={cn("size-4", isPlayingSound && "animate-pulse")} />
              </button>
            </span>
          </span>

          {/* Nghĩa tiếng Việt và định nghĩa tiếng Anh (bỏ ví dụ câu) */}
          <span className="py-2.5 block space-y-1.5">
            {effectiveViMeaning && (
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 block leading-snug">
                {effectiveViMeaning}
              </span>
            )}
            {effectiveEnDef && (
              <span className="text-xs text-muted-foreground leading-relaxed block">
                {effectiveEnDef}
              </span>
            )}
          </span>

          {/* Mũi tên chỉ thẻ */}
          <span className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-card/95 block" />
        </span>
      )}
    </span>
  );
}
