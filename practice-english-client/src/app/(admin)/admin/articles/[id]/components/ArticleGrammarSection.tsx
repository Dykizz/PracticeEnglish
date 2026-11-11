"use client";

import { Sparkles, Volume2, BookOpen } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdminEmptyState } from "@/components/admin/AdminEmptyState";
import { ArticleSentenceDto } from "@/types/article";
import { cn } from "@/lib/utils";

interface ArticleGrammarSectionProps {
  sentences?: ArticleSentenceDto[];
  playingSentenceId: string | null;
  onPlaySentence: (sentId: string, audioUrl?: string | null) => void;
}

export function ArticleGrammarSection({
  sentences = [],
  playingSentenceId,
  onPlaySentence,
}: ArticleGrammarSectionProps) {
  const sentencesWithGrammar = sentences.filter(
    (s) => s.grammarHints && s.grammarHints.length > 0
  );

  if (sentencesWithGrammar.length === 0) {
    return (
      <AdminEmptyState
        icon={Sparkles}
        title="Bài học này chưa có điểm ngữ pháp nào được ghi chú"
        description="Bạn có thể nhấn vào “Chỉnh sửa bài đọc” để bổ sung các cấu trúc ngữ pháp và mẫu câu cho từng câu."
      />
    );
  }

  return (
    <div className="space-y-4">
      {sentencesWithGrammar.map((sent, sIdx) => {
        const isPlaying = playingSentenceId === sent.id;

        return (
          <Card
            key={sent.id || sIdx}
            className="rounded-2xl border border-border/70 p-5 sm:p-6 bg-card space-y-4 shadow-xs"
          >
            {/* Tiêu đề câu và nút nghe */}
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className="text-xs font-mono font-bold bg-primary/10 text-primary border-primary/25"
                  >
                    Câu #{sent.orderIndex || sIdx + 1}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    Đoạn {sent.paragraphIndex}
                  </span>
                </div>
                <p className="text-base font-semibold text-foreground leading-relaxed">
                  {sent.englishText}
                </p>
                <p className="text-sm text-muted-foreground italic pl-3 border-l-2 border-primary/40 leading-relaxed">
                  {sent.vietnameseText}
                </p>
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
                title={sent.audioUrl ? "Nghe giọng đọc AI" : "Nghe phát âm"}
              >
                <Volume2 className={cn("size-4", isPlaying && "animate-pulse")} />
              </Button>
            </div>

            {/* Danh sách các cấu trúc ngữ pháp trong câu */}
            <div className="pt-3 border-t border-border/50 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Sparkles className="size-3.5 text-primary" />
                <span>Cấu trúc ngữ pháp áp dụng ({sent.grammarHints?.length || 0}):</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {sent.grammarHints?.map((g, gIdx) => (
                  <div
                    key={gIdx}
                    className="p-3.5 rounded-xl bg-muted/40 border border-border/60 space-y-1.5 hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-center gap-2 font-mono text-xs sm:text-sm font-bold text-primary">
                      <span className="size-2 rounded-full bg-primary shrink-0" />
                      <span>{g.pattern}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed pl-4">
                      {g.usage}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Từ vựng gắn với câu nếu có */}
            {sent.vocabularies && sent.vocabularies.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap pt-1 text-xs text-muted-foreground">
                <div className="flex items-center gap-1 font-medium">
                  <BookOpen className="size-3 text-primary" />
                  <span>Từ vựng liên quan:</span>
                </div>
                {sent.vocabularies.map((v, vIdx) => (
                  <Badge
                    key={v.id || vIdx}
                    variant="secondary"
                    className="text-xs px-2 py-0.5 rounded-md font-medium"
                  >
                    <span className="font-semibold text-foreground">{v.word}</span>
                    {v.vietnameseMeaning && (
                      <span className="text-muted-foreground ml-1">({v.vietnameseMeaning})</span>
                    )}
                  </Badge>
                ))}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}

