"use client";

import { useState } from "react";
import { Volume2, Calendar, RotateCw, CheckCircle2, Clock, PlusCircle, Pencil, Trash2, Lightbulb, ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LevelBadge } from "@/components/common/LevelBadge";
import { DeckWordDto, SrsState } from "@/types/deck";
import { VocabularyDto } from "@/types/vocabulary";
import { speakWord } from "@/lib/speech";
import { ttsService } from "@/services/tts-service";
import { useAuthStore } from "@/store/use-auth-store";
import { getPartOfSpeechLabel } from "@/lib/vocabulary-json-helpers";
import { cn } from "@/lib/utils";

interface VocabularyItemCardProps {
  item: DeckWordDto;
  onEdit?: (vocab: VocabularyDto) => void;
  onDelete?: (vocab: VocabularyDto) => void;
  isSystemDeck?: boolean;
}

export function VocabularyItemCard({
  item,
  onEdit,
  onDelete,
  isSystemDeck = false,
}: VocabularyItemCardProps) {
  const [isPlayingExample, setIsPlayingExample] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const handlePlayWord = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (item.word) {
      speakWord(item.word);
    }
  };

  const handlePlayExample = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const exampleText = item.example?.trim();
    if (!exampleText || isPlayingExample) return;

    const existingUrl = item.exampleAudioUrl || item.audioUrl;
    if (!existingUrl && !isAuthenticated) {
      speakWord(exampleText);
      return;
    }

    try {
      setIsPlayingExample(true);
      const audioUrl =
        existingUrl || (await ttsService.synthesizeToUrl({ text: exampleText }));
      const audio = new Audio(audioUrl);
      audio.onended = () => setIsPlayingExample(false);
      audio.onerror = () => setIsPlayingExample(false);
      await audio.play();
    } catch {
      setIsPlayingExample(false);
    }
  };

  const nextDate = item.nextReviewAt
    ? new Date(item.nextReviewAt).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" })
    : "Chưa có";

  const getStatusBadge = () => {
    if (item.isDue) {
      return (
        <Badge variant="outline" className="text-[11px] font-semibold border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 gap-1">
          <Clock className="size-3" /><span>Cần ôn hôm nay</span>
        </Badge>
      );
    }
    if (item.state === SrsState.Mastered) {
      return (
        <Badge variant="outline" className="text-[11px] font-semibold border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400 gap-1">
          <CheckCircle2 className="size-3" /><span>Đã thuộc lòng</span>
        </Badge>
      );
    }
    if (item.state === SrsState.Learning || item.state === SrsState.Review) {
      return (
        <Badge variant="outline" className="text-[11px] font-semibold border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400 gap-1">
          <RotateCw className="size-3" /><span>Đang củng cố</span>
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="text-[11px] font-semibold border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 gap-1">
        <PlusCircle className="size-3" /><span>Chưa học (Mới)</span>
      </Badge>
    );
  };

  return (
    <div
      onClick={() => setIsExpanded((prev) => !prev)}
      className="p-4 sm:p-5 rounded-2xl border border-border/80 bg-card hover:border-primary/40 hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-3 group cursor-pointer"
    >
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xl sm:text-2xl font-black tracking-tight text-foreground font-heading">
              {item.word}
            </span>
            <button
              type="button"
              onClick={handlePlayWord}
              className="size-7 rounded-full bg-primary/10 hover:bg-primary/20 text-primary flex items-center justify-center transition-all cursor-pointer hover:scale-110 active:scale-95 shrink-0"
              title="Phát âm"
            >
              <Volume2 className="size-3.5" />
            </button>
            <LevelBadge level={item.cefrLevel} size="sm" className="rounded-md" />
            {item.partOfSpeech && (
              <span className="text-[11px] font-medium text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded-md">
                {getPartOfSpeechLabel(item.partOfSpeech)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {getStatusBadge()}
            {!isSystemDeck && (onEdit || onDelete) && (
              <div className="flex items-center gap-0.5 border-l border-border/60 pl-1.5">
                {onEdit && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(item);
                    }}
                    className="size-7 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors cursor-pointer"
                    title="Chỉnh sửa từ vựng"
                  >
                    <Pencil className="size-3.5" />
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item);
                    }}
                    className="size-7 rounded-lg hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 flex items-center justify-center transition-colors cursor-pointer"
                    title="Gỡ khỏi bộ thẻ"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {item.phonetic && (
          <p className="text-xs font-mono text-muted-foreground">
            {item.phonetic}
          </p>
        )}

        <p className="text-sm sm:text-base font-bold text-primary leading-snug">
          {item.vietnameseMeaning}
        </p>

        {isExpanded && (
          <div className="space-y-3 pt-1 animate-in fade-in-0 duration-150">
            {item.example && (
              <div className="p-2.5 rounded-xl bg-muted/30 border border-border/50 text-xs text-muted-foreground space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground/80 tracking-wider">
                    Ví dụ:
                  </span>
                  <button
                    type="button"
                    onClick={handlePlayExample}
                    title={isPlayingExample ? "Đang phát câu ví dụ..." : "Phát âm câu ví dụ"}
                    className={cn(
                      "size-6 rounded-md flex items-center justify-center transition-all cursor-pointer shrink-0",
                      isPlayingExample
                        ? "bg-primary text-primary-foreground scale-105"
                        : "bg-muted/80 hover:bg-primary/15 hover:text-primary text-muted-foreground"
                    )}
                  >
                    <Volume2 className={cn("size-3", isPlayingExample && "animate-pulse")} />
                  </button>
                </div>
                <p className="italic leading-relaxed text-foreground/90 font-medium">
                  &quot;{item.example}&quot;
                </p>
                {item.exampleVi && (
                  <p className="text-[11px] text-muted-foreground not-italic leading-relaxed">
                    → {item.exampleVi}
                  </p>
                )}
              </div>
            )}

            {item.collocations && item.collocations.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Collocations:
                </span>
                {item.collocations.slice(0, 3).map((colloc, idx) => (
                  <span
                    key={`${colloc}-${idx}`}
                    className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-primary/5 text-primary border border-primary/15"
                  >
                    {colloc}
                  </span>
                ))}
              </div>
            )}

            {item.mnemonic && (
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-1.5">
                <Lightbulb className="size-3.5 shrink-0 text-amber-500 mt-0.5" />
                <span className="text-[11px] leading-relaxed">
                  <strong className="font-semibold text-amber-600 dark:text-amber-400">Mẹo nhớ:</strong> {item.mnemonic}
                </span>
              </div>
            )}

            <div className="pt-2.5 border-t border-border/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground font-medium">
              <div className="flex items-center gap-3">
                <span>Lần lặp: <strong className="text-foreground">{item.repetition}</strong></span>
                <span>Khoảng cách: <strong className="text-foreground">{item.intervalDays} ngày</strong></span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="size-3 text-muted-foreground" />
                <span>Ôn tiếp: <strong className="text-foreground">{nextDate}</strong></span>
              </div>
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={(e) => {
          e.stopPropagation();
          setIsExpanded((prev) => !prev);
        }}
        className="pt-2.5 border-t border-border/60 w-full flex items-center justify-between text-xs font-semibold text-muted-foreground hover:text-primary transition-colors cursor-pointer"
      >
        <span>{isExpanded ? "Thu gọn" : "Xem chi tiết"}</span>
        <ChevronDown
          className={cn(
            "size-4 transition-transform duration-200",
            isExpanded && "rotate-180"
          )}
        />
      </button>
    </div>
  );
}
