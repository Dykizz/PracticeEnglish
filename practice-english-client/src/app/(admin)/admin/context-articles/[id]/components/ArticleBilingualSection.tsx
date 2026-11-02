"use client";

import { Volume2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ContextParagraph } from "@/types/vocabulary";
import { cn } from "@/lib/utils";

interface ArticleBilingualSectionProps {
  paragraphs: ContextParagraph[];
  playingSentenceId: string | null;
  onPlaySentence: (sentId: string, audioUrl?: string | null) => void;
}

export function ArticleBilingualSection({
  paragraphs,
  playingSentenceId,
  onPlaySentence,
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

          <div className="space-y-2">
            {para.sentences?.map((sent, sIdx) => {
              const isPlaying = playingSentenceId === sent.id;

              return (
                <div
                  key={sent.id || sIdx}
                  className="py-2.5 sm:py-3 px-3.5 sm:px-4 rounded-xl border border-border/60 bg-muted/15 hover:bg-muted/30 transition-all flex items-start justify-between gap-4 group"
                >
                  <div className="flex-1 space-y-1.5">
                    <div className="text-base font-medium text-foreground leading-relaxed">
                      {sent.englishText}
                    </div>
                    <div className="text-sm text-muted-foreground italic pl-3 border-l-2 border-primary/40 leading-relaxed">
                      {sent.vietnameseText}
                    </div>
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

