"use client";

import { Volume2, Eye, Pencil, Trash2, ArrowUp, ArrowDown, Sparkles, Loader2, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { VocabularyDto } from "@/types/context-article";
import { getCefrBadgeStyle, getPartOfSpeechLabel } from "@/lib/vocabulary-json-helpers";
import { speakWord } from "@/lib/speech";
import { cn } from "@/lib/utils";

export interface DeckWordCardProps {
  word: VocabularyDto;
  index?: number;
  totalCount?: number;
  isReordering?: boolean;
  onReorderWord?: (vocabId: string, direction: "up" | "down") => void;
  onViewDetail: (word: VocabularyDto) => void;
  onEditWord: (word: VocabularyDto) => void;
  onRemoveWord: (word: VocabularyDto) => void;
  isPlayingAudio?: boolean;
  isGeneratingAudio?: boolean;
  onPlayExampleAudio?: (word: VocabularyDto) => void;
  onGenerateAudio?: (vocabId: string) => void;
}

export function DeckWordCard({
  word,
  index,
  totalCount = 0,
  isReordering = false,
  onReorderWord,
  onViewDetail,
  onEditWord,
  onRemoveWord,
  isPlayingAudio = false,
  isGeneratingAudio = false,
  onPlayExampleAudio,
  onGenerateAudio,
}: DeckWordCardProps) {
  return (
    <div className="rounded-2xl border border-border/80 bg-card hover:border-primary/40 hover:shadow-md transition-all duration-200 p-4 sm:p-5 flex flex-col justify-between gap-3 group">
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-lg sm:text-xl font-bold font-heading text-foreground group-hover:text-primary transition-colors tracking-tight">
                {word.word}
              </span>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => speakWord(word.word)}
                className="size-7 rounded-lg text-primary bg-primary/10 hover:bg-primary/20 shrink-0 cursor-pointer"
                title="Phát âm từ vựng"
              >
                <Volume2 className="size-3.5" />
              </Button>

              <Badge
                variant="outline"
                className={cn("text-[10px] px-1.5 py-0 border font-bold shadow-2xs", getCefrBadgeStyle(word.cefrLevel))}
              >
                {word.cefrLevel}
              </Badge>

              {word.partOfSpeech && (
                <span className="text-[11px] font-medium text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded-md">
                  {getPartOfSpeechLabel(word.partOfSpeech)}
                </span>
              )}
            </div>

            {word.phonetic && (
              <p className="text-xs text-muted-foreground font-mono">{word.phonetic}</p>
            )}
          </div>

          <div className="flex items-center gap-0.5 shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
            {onReorderWord && typeof index === "number" && (
              <>
                <Button type="button" variant="ghost" size="icon" disabled={isReordering || index === 0} onClick={() => onReorderWord(word.id, "up")} className="size-7 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer disabled:opacity-20" title="Di chuyển lên trên">
                  <ArrowUp className="size-3.5" />
                </Button>
                <Button type="button" variant="ghost" size="icon" disabled={isReordering || index === totalCount - 1} onClick={() => onReorderWord(word.id, "down")} className="size-7 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer disabled:opacity-20" title="Di chuyển xuống dưới">
                  <ArrowDown className="size-3.5" />
                </Button>
              </>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onViewDetail(word)}
              className="size-7.5 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
              title="Xem chi tiết từ vựng"
            >
              <Eye className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onEditWord(word)}
              className="size-7.5 rounded-lg text-muted-foreground hover:text-sky-600 cursor-pointer"
              title="Chỉnh sửa từ vựng"
            >
              <Pencil className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onRemoveWord(word)}
              className="size-7.5 rounded-lg text-muted-foreground hover:text-destructive cursor-pointer"
              title="Gỡ khỏi bộ thẻ này"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        </div>

        <div className="text-xs sm:text-sm font-semibold text-foreground/90 leading-relaxed">
          {word.vietnameseMeaning}
        </div>

        {word.example && (
          <div className="p-2.5 rounded-xl bg-muted/30 border border-border/50 text-xs text-muted-foreground leading-relaxed flex items-center justify-between gap-2">
            <span className="italic min-w-0 flex-1">&quot;{word.example}&quot;</span>
            <div className="flex items-center gap-1 shrink-0">
              {word.exampleAudioUrl || word.audioUrl ? (
                <>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onPlayExampleAudio?.(word)}
                    className={cn(
                      "size-6.5 rounded-lg transition-colors cursor-pointer",
                      isPlayingAudio
                        ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 animate-pulse"
                        : "text-emerald-600 hover:text-emerald-700 hover:bg-emerald-500/15"
                    )}
                    title="Nghe audio câu ví dụ"
                  >
                    <Volume2 className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={isGeneratingAudio}
                    onClick={() => onGenerateAudio?.(word.id)}
                    className="size-6.5 rounded-lg text-muted-foreground hover:text-amber-600 hover:bg-amber-500/10 cursor-pointer"
                    title="Sinh lại audio AI cho câu ví dụ"
                  >
                    {isGeneratingAudio ? (
                      <Loader2 className="size-3 animate-spin text-amber-600" />
                    ) : (
                      <RotateCw className="size-3" />
                    )}
                  </Button>
                </>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  disabled={isGeneratingAudio}
                  onClick={() => onGenerateAudio?.(word.id)}
                  className="h-6 px-2 text-[11px] rounded-lg border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 gap-1 cursor-pointer font-medium"
                  title="Sinh audio bằng Kokoro AI"
                >
                  {isGeneratingAudio ? (
                    <Loader2 className="size-3 animate-spin text-emerald-600" />
                  ) : (
                    <Sparkles className="size-3 text-amber-500" />
                  )}
                  <span>Sinh audio</span>
                </Button>
              )}
            </div>
          </div>
        )}

        {word.collocations && word.collocations.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
              Collocations:
            </span>
            {word.collocations.map((colloc, idx) => (
              <span
                key={`${colloc}-${idx}`}
                className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-primary/5 text-primary border border-primary/15"
              >
                {colloc}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

