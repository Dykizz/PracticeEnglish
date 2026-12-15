"use client";

import { WordLookupResult } from "@/lib/dictionary";
import { getPartOfSpeechLabel } from "@/lib/vocabulary-json-helpers";
import { Volume2, Check, X, Loader2, Layers, BookmarkPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface InstantLookupContentProps {
  word: string;
  data: WordLookupResult | null;
  isLoading: boolean;
  isPlayingAudio: boolean;
  selectedMeaningIndex: number;
  isAlreadyInList: boolean;
  onSelectMeaningIndex: (index: number) => void;
  onPlayAudio: () => void;
  onSaveToDeck?: (word: string) => void;
  onClose: () => void;
}

export function InstantLookupContent({
  word,
  data,
  isLoading,
  isPlayingAudio,
  selectedMeaningIndex,
  isAlreadyInList,
  onSelectMeaningIndex,
  onPlayAudio,
  onSaveToDeck,
  onClose,
}: InstantLookupContentProps) {
  const activeMeaning =
    data?.meanings && data.meanings.length > selectedMeaningIndex
      ? data.meanings[selectedMeaningIndex]
      : null;

  const currentPartOfSpeech = activeMeaning?.partOfSpeech || data?.partOfSpeech || "word";
  const currentVietnamese = activeMeaning?.vietnameseMeaning || data?.vietnameseMeaning || "";
  const currentDefinition = activeMeaning?.definition || data?.englishDefinition || "";
  const currentExample = activeMeaning?.example || data?.example;

  return (
    <>
      <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-border/60">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-heading font-bold text-lg text-foreground tracking-tight break-words select-text">
              {word}
            </span>
            {data?.isPhrase ? (
              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                Cụm từ
              </span>
            ) : data?.meanings && data.meanings.length <= 1 && data.partOfSpeech ? (
              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-primary/10 text-primary border border-primary/20">
                {getPartOfSpeechLabel(data.partOfSpeech)}
              </span>
            ) : null}
          </div>

          <div
            className="text-xs text-muted-foreground tracking-wide mt-0.5 select-text font-medium font-mono"
          >
            {isLoading ? "Đang tra cứu từ điển..." : data?.phonetic}
          </div>

          {data?.meanings && data.meanings.length > 1 && (
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                <Layers className="size-3" />
                Từ loại:
              </span>
              {data.meanings.map((m, idx) => (
                <button
                  key={`${m.partOfSpeech}-${idx}`}
                  type="button"
                  onClick={() => onSelectMeaningIndex(idx)}
                  className={cn(
                    "px-2 py-0.5 text-[10px] font-bold rounded-md transition-all cursor-pointer border",
                    selectedMeaningIndex === idx
                      ? "bg-primary text-primary-foreground border-primary shadow-2xs scale-105"
                      : "bg-muted/70 hover:bg-muted text-muted-foreground hover:text-foreground border-border/60"
                  )}
                >
                  {getPartOfSpeechLabel(m.partOfSpeech)}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onPlayAudio}
            title={data?.isPhrase ? "Đọc cụm từ này" : "Phát âm từ này"}
            className={cn(
              "size-8 rounded-xl flex items-center justify-center transition-all cursor-pointer",
              isPlayingAudio
                ? "bg-primary text-primary-foreground scale-110 shadow-sm"
                : "bg-muted hover:bg-primary/15 hover:text-primary text-muted-foreground"
            )}
          >
            <Volume2 className={cn("size-4", isPlayingAudio && "animate-pulse")} />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="size-8 rounded-xl flex items-center justify-center bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground transition-all cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      <div className="py-3 space-y-2.5">
        {isLoading ? (
          <div className="flex items-center justify-center py-4 text-xs text-muted-foreground gap-2">
            <Loader2 className="size-4 animate-spin text-primary" />
            <span>Đang tra cứu từ điển và dịch nghĩa...</span>
          </div>
        ) : (
          <>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">
                Nghĩa Tiếng Việt:
              </div>
              <div className="text-sm font-bold text-primary leading-snug select-text">
                {currentVietnamese || (
                  <span className="text-xs font-normal text-muted-foreground italic">
                    Chưa có bản dịch tiếng Việt
                  </span>
                )}
              </div>
            </div>

            {currentDefinition && (
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">
                  Định nghĩa Tiếng Anh ({getPartOfSpeechLabel(currentPartOfSpeech)}):
                </div>
                <div className="text-xs text-muted-foreground line-clamp-3 leading-relaxed select-text">
                  {currentDefinition}
                </div>
              </div>
            )}

            {currentExample && (
              <div className="p-2 rounded-xl bg-muted/50 border border-border/50 text-[11px] text-muted-foreground italic leading-relaxed select-text">
                &ldquo;{currentExample}&rdquo;
              </div>
            )}
          </>
        )}
      </div>

      <div className="pt-2.5 border-t border-border/60 flex items-center justify-between gap-2 flex-wrap">
        {isAlreadyInList ? (
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold border border-emerald-500/20">
            <Check className="size-3" />
            <span>Từ vựng mục tiêu</span>
          </div>
        ) : (
          <span className="text-[11px] text-muted-foreground">
            {data?.isPhrase ? "Tra cụm từ" : "Tra từ nhanh"}
          </span>
        )}

        {onSaveToDeck && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onSaveToDeck(word)}
            className="h-8 px-2.5 rounded-xl text-xs font-semibold gap-1.5 text-primary border-primary/30 hover:bg-primary/10 cursor-pointer ml-auto"
          >
            <BookmarkPlus className="size-3.5" />
            <span>Lưu vào bộ thẻ</span>
          </Button>
        )}
      </div>
    </>
  );
}

