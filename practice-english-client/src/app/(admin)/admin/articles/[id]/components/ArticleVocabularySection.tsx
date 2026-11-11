"use client";

import { Volume2, Lightbulb, Link2, BookOpen, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AdminEmptyState } from "@/components/admin/AdminEmptyState";
import { VocabularyItem } from "@/types/vocabulary";
import { getCefrBadgeStyle, getPartOfSpeechLabel } from "@/lib/vocabulary-json-helpers";
import { cn } from "@/lib/utils";

interface ArticleVocabularySectionProps {
  vocabularyList?: VocabularyItem[];
  playingWordId: string | null;
  playingExampleId?: string | null;
  onPlayWord: (id: string, word: string) => void;
  onPlayExample?: (id: string, audioUrl?: string | null, exampleText?: string | null) => void;
}

function escapeRegExp(string: string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function renderHighlightedExample(example?: string | null, word?: string | null) {
  if (!example?.trim() || !word?.trim()) return null;
  const wordRegex = new RegExp(`(\\b${escapeRegExp(word.trim())}\\w*\\b)`, "gi");
  const parts = example.split(wordRegex);

  return parts.map((part, pIdx) => {
    const isMatch = part.toLowerCase().startsWith(word.trim().toLowerCase());
    if (isMatch) {
      return (
        <mark
          key={pIdx}
          className="bg-primary/15 text-primary font-bold px-1 rounded-sm not-italic border-b border-primary/30"
        >
          {part}
        </mark>
      );
    }
    return <span key={pIdx}>{part}</span>;
  });
}

export function ArticleVocabularySection({
  vocabularyList,
  playingWordId,
  playingExampleId,
  onPlayWord,
  onPlayExample,
}: ArticleVocabularySectionProps) {
  if (!vocabularyList || vocabularyList.length === 0) {
    return (
      <AdminEmptyState
        icon={BookOpen}
        title="Bài học này chưa có từ vựng mục tiêu"
        description="Bạn có thể nhấn vào “Chỉnh sửa bài đọc” và chuyển tới tab “Từ vựng mục tiêu” để thêm từ hoặc nhập JSON tự động."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {vocabularyList.map((item, idx) => {
        const isPlayingWord = playingWordId === item.id;
        const isPlayingExample = playingExampleId === item.id;
        const hasExampleAudio = Boolean(item.exampleAudioUrl || item.audioUrl);

        // Highlight từ khóa bên trong câu ví dụ tiếng Anh
        const highlightedExample = renderHighlightedExample(item.example, item.word);

        return (
          <Card
            key={item.id || idx}
            className="rounded-3xl border border-border/80 bg-card hover:border-primary/40 hover:shadow-md transition-all duration-200 p-5 sm:p-6 flex flex-col justify-between gap-4 group text-left relative overflow-hidden"
          >
            {/* Header: Từ vựng, Phiên âm, CEFR, Từ loại, Nút phát âm */}
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-heading font-bold text-xl sm:text-2xl text-foreground group-hover:text-primary transition-colors tracking-tight">
                      {item.word}
                    </span>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => onPlayWord(item.id, item.word)}
                      className={cn(
                        "size-8 rounded-xl shrink-0 cursor-pointer transition-all",
                        isPlayingWord
                          ? "bg-primary text-primary-foreground shadow-xs animate-pulse"
                          : "text-primary bg-primary/10 hover:bg-primary/20"
                      )}
                      title="Nghe phát âm từ vựng"
                    >
                      <Volume2 className="size-4" />
                    </Button>

                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[11px] px-2 py-0.5 border font-bold shadow-2xs rounded-full",
                        getCefrBadgeStyle(item.cefrLevel)
                      )}
                    >
                      {item.cefrLevel}
                    </Badge>

                    {item.partOfSpeech && (
                      <span className="text-[11px] font-semibold text-muted-foreground bg-muted/70 px-2 py-0.5 rounded-md border border-border/60">
                        {getPartOfSpeechLabel(item.partOfSpeech)}
                      </span>
                    )}
                  </div>

                  {item.phonetic && (
                    <div className="text-xs sm:text-sm text-muted-foreground font-mono tracking-wide">
                      {item.phonetic}
                    </div>
                  )}
                </div>
              </div>

              {/* Nghĩa tiếng Việt (Tiêu điểm chính) */}
              <div className="space-y-1.5 pt-0.5">
                <div className="text-base sm:text-lg font-bold text-foreground leading-snug flex items-baseline gap-2">
                  <span className="size-2 rounded-full bg-primary shrink-0 self-center" />
                  <span>{item.vietnameseMeaning}</span>
                </div>

                {/* Định nghĩa tiếng Anh (English Definition) */}
                {item.englishDefinition && (
                  <div className="flex items-start gap-2 text-xs sm:text-sm text-muted-foreground leading-relaxed bg-muted/40 p-2.5 rounded-xl border border-border/50">
                    <BookOpen className="size-3.5 text-primary shrink-0 mt-0.5" />
                    <span className="italic">{item.englishDefinition}</span>
                  </div>
                )}
              </div>

              {/* Khối Câu ví dụ ngữ cảnh (Contextual Example Bubble) */}
              {item.example && (
                <div className="p-3.5 sm:p-4 rounded-2xl bg-muted/30 border border-border/60 space-y-2 text-left relative transition-colors group-hover:bg-muted/40">
                  <div className="flex items-center justify-between gap-2 border-b border-border/40 pb-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-foreground/80">
                      <Quote className="size-3.5 text-primary" />
                      <span>Câu ví dụ ngữ cảnh</span>
                    </div>

                    {onPlayExample && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          onPlayExample(
                            item.id,
                            item.exampleAudioUrl || item.audioUrl,
                            item.example
                          )
                        }
                        className={cn(
                          "rounded-xl h-7 px-2.5 text-xs font-semibold gap-1.5 transition-all cursor-pointer shadow-2xs",
                          isPlayingExample
                            ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40 animate-pulse"
                            : hasExampleAudio
                            ? "border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10"
                            : "border-border text-muted-foreground hover:text-foreground"
                        )}
                        title={
                          hasExampleAudio
                            ? "Nghe giọng đọc câu ví dụ"
                            : "Phát âm câu ví dụ bằng giọng đọc máy"
                        }
                      >
                        <Volume2 className="size-3.5" />
                        <span>Nghe ví dụ</span>
                      </Button>
                    )}
                  </div>

                  <div className="italic text-foreground font-medium text-xs sm:text-sm leading-relaxed">
                    &ldquo;{highlightedExample || item.example}&rdquo;
                  </div>

                  {item.exampleVi && (
                    <div className="text-muted-foreground text-xs leading-relaxed pt-1.5 border-t border-border/30">
                      {item.exampleVi}
                    </div>
                  )}
                </div>
              )}

              {/* Collocations (Cụm từ liên kết) */}
              {item.collocations && item.collocations.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center gap-1 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    <Link2 className="size-3 text-primary shrink-0" />
                    <span>Cụm từ liên kết (Collocations):</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {item.collocations.map((colloc, cIdx) => (
                      <span
                        key={cIdx}
                        className="px-2.5 py-1 rounded-lg bg-primary/5 text-primary border border-primary/20 text-xs font-medium hover:bg-primary/10 transition-colors"
                      >
                        {colloc}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Mẹo ghi nhớ (Mnemonic) */}
              {item.mnemonic && (
                <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs sm:text-sm transition-all">
                  <div className="size-6 rounded-lg bg-amber-500/20 flex items-center justify-center shrink-0 mt-0.5 text-amber-700 dark:text-amber-400">
                    <Lightbulb className="size-3.5" />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <div className="font-bold text-xs text-amber-800 dark:text-amber-300">
                      Mẹo ghi nhớ siêu trí nhớ:
                    </div>
                    <div className="text-xs sm:text-sm text-amber-900/90 dark:text-amber-200/90 leading-relaxed font-normal">
                      {item.mnemonic}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
