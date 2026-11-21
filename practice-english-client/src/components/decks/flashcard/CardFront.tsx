"use client";

import { Volume2, Sparkles, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LevelBadge } from "@/components/common/LevelBadge";
import { VocabularyDto } from "@/types/vocabulary";
import { getPartOfSpeechLabel } from "@/lib/vocabulary-json-helpers";

interface CardFrontProps {
  vocabulary: VocabularyDto;
  isAgainInSession?: boolean;
  onPlayAudio: (e: React.MouseEvent) => void;
}

export function CardFront({
  vocabulary,
  isAgainInSession,
  onPlayAudio,
}: CardFrontProps) {
  // Tạo câu hỏi che từ (Cloze test) từ câu ví dụ (chuẩn hóa regex escape ký tự đặc biệt)
  const clozeExample = vocabulary.example
    ? (() => {
        const escapedWord = vocabulary.word.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return vocabulary.example.replace(
          new RegExp(`\\b${escapedWord}\\b`, "gi"),
          " [ _____ ] "
        );
      })()
    : null;

  return (
    <div className="flex flex-col justify-between h-full p-4 sm:p-6 select-none">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge
            variant="secondary"
            className="text-xs font-semibold px-2 py-0.5 rounded-md"
          >
            {getPartOfSpeechLabel(vocabulary.partOfSpeech)}
          </Badge>
          <LevelBadge level={vocabulary.cefrLevel} size="sm" className="rounded-md" />
        </div>

        {isAgainInSession && (
          <Badge variant="destructive" className="text-[11px] font-semibold animate-pulse rounded-md">
            Lặp lại trong phiên
          </Badge>
        )}
      </div>

      <div className="my-auto text-center space-y-2.5 py-2">
        <div className="inline-flex items-center gap-2.5 justify-center">
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground font-heading">
            {vocabulary.word}
          </h2>

          <button
            type="button"
            onClick={onPlayAudio}
            className="size-9 rounded-full bg-primary/10 hover:bg-primary/20 text-primary flex items-center justify-center transition-all cursor-pointer hover:scale-110 active:scale-95 shadow-2xs shrink-0"
            title="Phát âm từ vựng (R)"
          >
            <Volume2 className="size-4" />
          </button>
        </div>

        {vocabulary.phonetic && (
          <div className="text-muted-foreground font-mono text-xs sm:text-sm">
            {vocabulary.phonetic}
          </div>
        )}

        {clozeExample && (
          <div className="max-w-md mx-auto mt-3 p-3 rounded-xl bg-muted/40 border border-border/70 text-foreground/80 text-xs sm:text-sm leading-relaxed text-center shadow-2xs">
            <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-primary mb-0.5">
              <BookOpen className="size-3" />
              <span>Gợi ý ngữ cảnh:</span>
            </div>
            <p className="italic font-medium text-foreground">
              &quot;{clozeExample}&quot;
            </p>
          </div>
        )}
      </div>

      <div className="text-center pt-2 border-t border-border/50">
        <p className="text-[11px] text-muted-foreground inline-flex items-center gap-1.5">
          <Sparkles className="size-3 text-primary animate-pulse" />
          <span>
            <span className="sm:hidden">Chạm vào thẻ để lật đáp án</span>
            <span className="hidden sm:inline">
              Bấm vào thẻ hoặc phím{" "}
              <kbd className="px-1.5 py-0.2 rounded bg-muted border border-border text-foreground font-mono font-bold text-[10px]">
                Space
              </kbd>{" "}
              để lật đáp án
            </span>
          </span>
        </p>
      </div>
    </div>
  );
}
