"use client";

import { BookA, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { VocabularyHint, GrammarHint } from "@/types/practice";
import { cn } from "@/lib/utils";

export interface VocabHintItem extends VocabularyHint {
  sentenceOrder: number;
}

export interface GrammarHintItem extends GrammarHint {
  sentenceOrder: number;
}

interface VocabGrammarPanelProps {
  vocabList: VocabHintItem[];
  grammarList: GrammarHintItem[];
  className?: string;
}

export function VocabGrammarPanel({
  vocabList,
  grammarList,
  className,
}: VocabGrammarPanelProps) {
  return (
    <div className={cn("grid grid-cols-1 md:grid-cols-2 gap-6 items-start", className)}>
      <Card className="rounded-2xl border-border/70 shadow-2xs">
        <CardHeader className="py-3 px-5 border-b border-border/50">
          <CardTitle className="text-sm sm:text-base font-bold flex items-center gap-2 text-foreground">
            <BookA className="size-4.5 text-primary" />
            <span>Kho từ vựng trọng tâm ({vocabList.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5 p-4 max-h-[500px] overflow-y-auto [scrollbar-width:thin] pr-2">
          {vocabList.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center italic">
              Chưa có từ vựng gợi ý nào.
            </p>
          ) : (
            vocabList.map((v, i) => (
              <div
                key={i}
                className="p-3 bg-muted/20 hover:bg-muted/30 border border-border/40 rounded-xl flex items-center justify-between text-sm gap-3 transition-colors"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <strong className="text-foreground font-semibold text-sm">
                      {v.word}
                    </strong>
                    {v.type && (
                      <span className="text-muted-foreground italic text-xs">
                        ({v.type})
                      </span>
                    )}
                  </div>
                  <p className="text-muted-foreground text-xs sm:text-sm leading-normal line-clamp-2">
                    {v.meaning}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="text-xs text-muted-foreground bg-background shrink-0 font-medium px-2 py-0.5"
                >
                  Câu {v.sentenceOrder}
                </Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/70 shadow-2xs">
        <CardHeader className="py-3 px-5 border-b border-border/50">
          <CardTitle className="text-sm sm:text-base font-bold flex items-center gap-2 text-foreground">
            <Sparkles className="size-4.5 text-primary" />
            <span>Ngữ pháp & Cấu trúc câu ({grammarList.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5 p-4 max-h-[500px] overflow-y-auto [scrollbar-width:thin] pr-2">
          {grammarList.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center italic">
              Chưa có cấu trúc ngữ pháp nào.
            </p>
          ) : (
            grammarList.map((g, i) => (
              <div
                key={i}
                className="p-3 bg-muted/20 hover:bg-muted/30 border border-border/40 rounded-xl space-y-1 text-sm transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-foreground font-semibold text-xs sm:text-sm bg-muted/60 px-2 py-0.5 rounded">
                    {g.pattern}
                  </span>
                  <Badge
                    variant="outline"
                    className="text-xs text-muted-foreground bg-background shrink-0 font-medium px-2 py-0.5"
                  >
                    Câu {g.sentenceOrder}
                  </Badge>
                </div>
                <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">{g.usage}</p>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
