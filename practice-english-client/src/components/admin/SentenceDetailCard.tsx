"use client";

import { Badge } from "@/components/ui/badge";
import { BookA, Sparkles } from "lucide-react";
import { VocabularyHint, GrammarHint } from "@/types/practice";
import { cn } from "@/lib/utils";

export interface SentenceDetailItem {
  id?: string;
  orderIndex: number;
  vietnameseText: string;
  englishText: string;
  alternativeAnswers?: string[];
  vocabularyHints?: VocabularyHint[];
  grammarHints?: GrammarHint[];
}

interface SentenceDetailCardProps {
  sentence: SentenceDetailItem;
  className?: string;
  isHighlighted?: boolean;
}

export function SentenceDetailCard({
  sentence: s,
  className,
  isHighlighted = false,
}: SentenceDetailCardProps) {
  return (
    <div
      id={`sentence-card-${s.orderIndex}`}
      className={cn(
        "bg-card border rounded-2xl p-5 shadow-2xs space-y-3.5 transition-all duration-300",
        isHighlighted
          ? "border-primary ring-2 ring-primary/40 shadow-md bg-primary/[0.02]"
          : "border-border/70 hover:border-border",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-border/50 pb-2.5">
        <Badge
          variant="secondary"
          className="font-bold text-xs sm:text-sm bg-primary/10 text-primary border-primary/20 rounded-lg px-2.5 py-0.5"
        >
          Câu {s.orderIndex}
        </Badge>
        <span className="text-xs sm:text-sm text-muted-foreground italic">
          {s.vocabularyHints?.length || 0} từ vựng • {s.grammarHints?.length || 0} ngữ pháp
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-1.5 p-3.5 rounded-xl bg-muted/20 border border-border/30">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Bản dịch tiếng Việt:
          </span>
          <p className="text-sm sm:text-base font-medium text-foreground leading-relaxed">
            {s.vietnameseText}
          </p>
        </div>

        <div className="space-y-1.5 p-3.5 rounded-xl bg-primary/5 border border-primary/20">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            Bản dịch tiếng Anh chuẩn:
          </span>
          <p className="text-sm sm:text-base text-primary font-medium leading-relaxed">
            {s.englishText}
          </p>
        </div>
      </div>

      {s.alternativeAnswers && s.alternativeAnswers.length > 0 && (
        <div className="space-y-2 pt-1">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Các đáp án đúng khác chấp nhận được:
          </span>
          <div className="flex flex-col gap-2">
            {s.alternativeAnswers.map((ans, idx) => (
              <div
                key={idx}
                className="text-sm font-medium bg-muted/20 border border-border/40 px-3.5 py-2.5 rounded-xl leading-relaxed text-foreground"
              >
                {ans}
              </div>
            ))}
          </div>
        </div>
      )}

      {(Boolean(s.vocabularyHints?.length) || Boolean(s.grammarHints?.length)) && (
        <div className="pt-2 border-t border-border/40 grid grid-cols-1 md:grid-cols-2 gap-4">
          {s.vocabularyHints && s.vocabularyHints.length > 0 && (
            <div className="space-y-2">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <BookA className="size-4 text-primary" />
                <span>Từ vựng trọng tâm:</span>
              </span>
              <div className="space-y-1.5">
                {s.vocabularyHints.map((v, i) => (
                  <div
                    key={i}
                    className="text-sm bg-muted/30 px-3.5 py-2.5 rounded-xl border border-border/30 flex items-center justify-between flex-wrap gap-2"
                  >
                    <span className="flex items-center gap-1.5">
                      <strong className="text-foreground font-semibold">{v.word}</strong>{" "}
                      {v.type && (
                        <span className="text-muted-foreground italic text-xs">({v.type})</span>
                      )}
                    </span>
                    <span className="text-muted-foreground text-xs sm:text-sm font-medium">
                      {v.meaning}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {s.grammarHints && s.grammarHints.length > 0 && (
            <div className="space-y-2">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Sparkles className="size-4 text-primary" />
                <span>Ngữ pháp & Cấu trúc:</span>
              </span>
              <div className="space-y-1.5">
                {s.grammarHints.map((g, i) => (
                  <div
                    key={i}
                    className="text-sm bg-muted/30 px-3.5 py-2.5 rounded-xl border border-border/30 space-y-1"
                  >
                    <p className="text-foreground font-semibold text-xs sm:text-sm font-mono">{g.pattern}</p>
                    <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">{g.usage}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
