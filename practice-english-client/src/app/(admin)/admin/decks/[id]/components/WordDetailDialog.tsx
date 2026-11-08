"use client";

import { Volume2, Sparkles, BookOpen, Pencil, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { VocabularyDto } from "@/types/context-article";
import { getCefrBadgeStyle, getPartOfSpeechLabel } from "@/lib/vocabulary-json-helpers";
import { useWordDetailAudio } from "../hooks/useWordDetailAudio";
import { cn } from "@/lib/utils";

export interface WordDetailDialogProps {
  vocabulary: VocabularyDto | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (vocab: VocabularyDto) => void;
}

export function WordDetailDialog({
  vocabulary,
  isOpen,
  onClose,
  onEdit,
}: WordDetailDialogProps) {
  const {
    isPlayingExample,
    isLoadingExample,
    handlePlayWord,
    handlePlayExample,
  } = useWordDetailAudio(vocabulary, isOpen);

  if (!vocabulary) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 sm:p-7">
        <DialogHeader className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className={cn("text-xs font-bold px-2.5 py-0.5 border shadow-2xs", getCefrBadgeStyle(vocabulary.cefrLevel))}
              >
                {vocabulary.cefrLevel}
              </Badge>
              <Badge variant="secondary" className="text-xs font-medium">
                {getPartOfSpeechLabel(vocabulary.partOfSpeech)}
              </Badge>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onClose();
                onEdit(vocabulary);
              }}
              className="gap-1.5 h-8 text-xs rounded-xl cursor-pointer hover:bg-muted"
            >
              <Pencil className="size-3.5" />
              <span>Chỉnh sửa</span>
            </Button>
          </div>

          <div className="flex items-baseline gap-3 pt-1">
            <DialogTitle className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground font-heading">
              {vocabulary.word}
            </DialogTitle>
            {vocabulary.phonetic && (
              <span className="text-sm font-mono text-muted-foreground">
                {vocabulary.phonetic}
              </span>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handlePlayWord}
              title="Phát âm từ vựng"
              className="size-8 rounded-full bg-primary/10 text-primary hover:bg-primary/20 shrink-0 cursor-pointer"
            >
              <Volume2 className="size-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <div className="p-3.5 rounded-2xl bg-muted/40 border border-border/70 space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Nghĩa tiếng Việt
            </p>
            <p className="text-base font-bold text-foreground">
              {vocabulary.vietnameseMeaning}
            </p>
            {vocabulary.englishDefinition && (
              <p className="text-xs text-muted-foreground italic pt-1">
                {vocabulary.englishDefinition}
              </p>
            )}
          </div>

          {vocabulary.collocations && vocabulary.collocations.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Collocations
              </p>
              <div className="flex flex-wrap gap-1.5">
                {vocabulary.collocations.map((col, idx) => (
                  <Badge
                    key={idx}
                    variant="outline"
                    className="text-xs border-primary/20 bg-primary/5 text-primary px-2.5 py-1 rounded-lg"
                  >
                    {col}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {vocabulary.example && (
            <div className="p-3.5 rounded-2xl bg-card border border-border/70 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen className="size-3.5 text-primary" />
                  <span>Câu ví dụ thực tế</span>
                </p>
                <Button
                  type="button"
                  variant={isPlayingExample ? "default" : "outline"}
                  size="sm"
                  disabled={isLoadingExample}
                  onClick={handlePlayExample}
                  className={cn(
                    "h-7 px-2.5 text-xs gap-1.5 rounded-lg cursor-pointer transition-colors",
                    isPlayingExample
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                      : "border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10"
                  )}
                >
                  {isLoadingExample ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Volume2 className={cn("size-3.5", isPlayingExample && "animate-pulse")} />
                  )}
                  <span>
                    {isLoadingExample ? "Đang tải..." : isPlayingExample ? "Đang phát..." : "Nghe câu"}
                  </span>
                </Button>
              </div>
              <p className="text-sm font-medium text-foreground leading-relaxed">
                &ldquo;{vocabulary.example}&rdquo;
              </p>
              {vocabulary.exampleVi && (
                <p className="text-xs text-muted-foreground leading-relaxed italic">
                  → {vocabulary.exampleVi}
                </p>
              )}
            </div>
          )}

          {vocabulary.mnemonic && (
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-foreground space-y-1">
              <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-semibold text-xs">
                <Sparkles className="size-3.5" />
                <span>Mẹo ghi nhớ liên tưởng (Mnemonic)</span>
              </div>
              <p className="text-xs text-foreground/90 leading-relaxed">
                {vocabulary.mnemonic}
              </p>
            </div>
          )}
        </div>

        <DialogFooter className="pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="rounded-xl text-xs h-9 cursor-pointer"
          >
            Đóng
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
