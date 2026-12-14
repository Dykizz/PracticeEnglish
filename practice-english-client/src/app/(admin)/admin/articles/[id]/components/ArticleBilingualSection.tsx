"use client";

import { Volume2, VolumeX, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArticleParagraph } from "@/types/article";
import { cn } from "@/lib/utils";

interface ArticleBilingualSectionProps {
  paragraphs: ArticleParagraph[];
  playingSentenceId: string | null;
  isPlayingAll?: boolean;
  onPlaySentence: (sentId: string, audioUrl?: string | null) => void;
  onPlayAll?: () => void;
}

export function ArticleBilingualSection({
  paragraphs,
  playingSentenceId,
  isPlayingAll = false,
  onPlaySentence,
  onPlayAll,
}: ArticleBilingualSectionProps) {
  if (!paragraphs || paragraphs.length === 0) {
    return (
      <Card className="rounded-3xl border border-border/80 bg-card p-8 text-center text-sm text-muted-foreground italic">
        Bài đọc chưa có đoạn văn nào.
      </Card>
    );
  }

  return (
    <Card className="rounded-3xl border border-border/80 bg-card p-6 sm:p-8 shadow-xs space-y-8">
      {onPlayAll && (
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-border/60">
          <span className="text-xs font-medium text-muted-foreground">
            Nghe duyệt tuần tự từng câu trong bài để kiểm tra chất lượng phát âm và ngắt nghỉ
          </span>
          <Button
            type="button"
            variant={isPlayingAll ? "default" : "outline"}
            size="sm"
            onClick={onPlayAll}
            className="rounded-xl h-8 px-3 gap-1.5 text-xs font-semibold shrink-0 cursor-pointer"
          >
            {isPlayingAll ? (
              <>
                <VolumeX className="size-3.5" />
                <span>Dừng nghe</span>
              </>
            ) : (
              <>
                <Volume2 className="size-3.5 text-primary" />
                <span>Nghe toàn bài</span>
              </>
            )}
          </Button>
        </div>
      )}

      {paragraphs.map((para, pIdx) => (
        <section key={para.id || pIdx} className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="text-xs font-bold uppercase tracking-wider text-primary border-primary/30"
            >
              Đoạn văn {pIdx + 1}
            </Badge>
            <div className="flex-1 h-[1px] bg-border/60" />
          </div>

          <div className="space-y-3">
            {para.sentences?.map((sent, sIdx) => {
              const isPlaying = playingSentenceId === sent.id;
              const hasGrammar = sent.grammarHints && sent.grammarHints.length > 0;
              const hasVocab = sent.vocabularies && sent.vocabularies.length > 0;

              return (
                <div
                  key={sent.id || sIdx}
                  className={cn(
                    "py-3 px-4 rounded-xl border transition-all flex items-start justify-between gap-4 group",
                    isPlaying
                      ? "border-primary/40 bg-primary/5 ring-1 ring-primary/20"
                      : "border-border/60 bg-muted/15 hover:bg-muted/30"
                  )}
                >
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start gap-2">
                      <span className="text-xs font-mono font-bold text-muted-foreground/60 bg-muted/60 px-1.5 py-0.5 rounded shrink-0 mt-0.5">
                        #{sent.orderIndex || sIdx + 1}
                      </span>
                      <div className="text-base font-medium text-foreground leading-relaxed">
                        {sent.englishText}
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground italic pl-3 border-l-2 border-primary/40 leading-relaxed">
                      {sent.vietnameseText}
                    </div>

                    {/* Điểm ngữ pháp sử dụng trong câu */}
                    {hasGrammar && (
                      <div className="pt-2 pl-3 border-t border-border/40 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-primary tracking-wide">
                          <Sparkles className="size-3.5 text-primary" />
                          <span>Ngữ pháp & Cấu trúc ({sent.grammarHints!.length}):</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {sent.grammarHints!.map((g, gIdx) => (
                            <div
                              key={gIdx}
                              className="p-2.5 rounded-xl bg-background border border-primary/20 space-y-1 shadow-2xs"
                            >
                              <div className="text-xs font-mono font-bold text-primary flex items-center gap-1.5">
                                <span className="size-1.5 rounded-full bg-primary" />
                                <span>{g.pattern}</span>
                              </div>
                              <div className="text-xs text-muted-foreground leading-relaxed">
                                {g.usage}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Từ vựng gắn liền với câu */}
                    {hasVocab && (
                      <div className="flex items-center gap-1.5 flex-wrap pt-1 text-xs text-muted-foreground">
                        <span className="text-[11px] font-semibold text-muted-foreground">Từ vựng mục tiêu:</span>
                        {sent.vocabularies!.map((v, vIdx) => (
                          <span
                            key={v.id || vIdx}
                            className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-muted/70 text-foreground border border-border/50"
                          >
                            <span className="font-semibold">{v.word}</span>
                            {v.vietnameseMeaning && (
                              <span className="text-muted-foreground">({v.vietnameseMeaning})</span>
                            )}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onPlaySentence(sent.id, sent.audioUrl)}
                    className={cn(
                      "size-8 rounded-xl shrink-0 transition-all cursor-pointer",
                      isPlaying
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-primary hover:bg-primary/10"
                    )}
                    title={sent.audioUrl ? "Nghe giọng đọc AI (Kokoro)" : "Nghe phát âm câu này"}
                  >
                    <Volume2 className={cn("size-4", isPlaying && "animate-pulse")} />
                  </Button>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </Card>
  );
}

