"use client";

import { Volume2, Lightbulb, BookMarked, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LevelBadge } from "@/components/common/LevelBadge";
import { VocabularyDto } from "@/types/context-article";
import { getPartOfSpeechLabel } from "@/lib/vocabulary-json-helpers";

interface CardBackProps {
  vocabulary: VocabularyDto;
  onPlayAudio: (e: React.MouseEvent) => void;
  onFlipBack?: () => void;
}

export function CardBack({ vocabulary, onPlayAudio, onFlipBack }: CardBackProps) {
  return (
    <div className="flex flex-col justify-between h-full p-4 sm:p-6 overflow-y-auto [scrollbar-width:thin]">
      <div className="space-y-3">
        <div className="border-b border-border/60 pb-2 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground font-heading">
                {vocabulary.word}
              </h3>
              <button
                type="button"
                onClick={onPlayAudio}
                className="size-7 rounded-full bg-primary/10 hover:bg-primary/20 text-primary flex items-center justify-center transition-all cursor-pointer hover:scale-110 active:scale-95 shrink-0"
                title="Phát âm"
              >
                <Volume2 className="size-3.5" />
              </button>
            </div>
            {vocabulary.phonetic && (
              <p className="text-[11px] font-mono text-muted-foreground mt-0.5">
                {vocabulary.phonetic}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            {vocabulary.partOfSpeech && (
              <Badge variant="secondary" className="text-xs font-semibold px-2 py-0.5 rounded-md">
                {getPartOfSpeechLabel(vocabulary.partOfSpeech)}
              </Badge>
            )}
            <LevelBadge level={vocabulary.cefrLevel} size="sm" className="rounded-md" />
            {onFlipBack && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onFlipBack();
                }}
                className="size-7 rounded-lg bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-all cursor-pointer"
                title="Lật lại mặt trước"
              >
                <RotateCcw className="size-3" />
              </button>
            )}
          </div>
        </div>

        <div className="space-y-0.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Ý nghĩa tiếng Việt
          </span>
          <p className="text-lg sm:text-xl font-black text-primary leading-snug">
            {vocabulary.vietnameseMeaning}
          </p>
          {vocabulary.englishDefinition && (
            <p className="text-xs text-muted-foreground leading-relaxed italic mt-0.5">
              {vocabulary.englishDefinition}
            </p>
          )}
        </div>

        {vocabulary.collocations && vocabulary.collocations.length > 0 && (
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Cụm từ liên quan
            </span>
            <div className="flex flex-wrap gap-1">
              {vocabulary.collocations.map((col, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-md bg-muted/60 text-foreground border border-border/60 text-[11px] font-medium"
                >
                  {col}
                </span>
              ))}
            </div>
          </div>
        )}

        {vocabulary.example && (
          <div className="p-3 rounded-xl bg-muted/40 border border-border/70 space-y-1 shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
              <BookMarked className="size-3 text-teal-500" />
              <span>Ví dụ ngữ cảnh:</span>
            </div>
            <p className="text-xs sm:text-sm text-foreground font-semibold leading-relaxed">
              &quot;{vocabulary.example}&quot;
            </p>
            {vocabulary.exampleVi && (
              <p className="text-[11px] text-muted-foreground italic leading-relaxed">
                {vocabulary.exampleVi}
              </p>
            )}
          </div>
        )}

        {vocabulary.mnemonic && (
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2">
            <Lightbulb className="size-3.5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
            <div className="leading-relaxed text-[11px]">
              <strong className="text-amber-700 dark:text-amber-300">Mẹo ghi nhớ:</strong>{" "}
              {vocabulary.mnemonic}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
