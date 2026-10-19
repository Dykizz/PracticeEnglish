"use client";

import Link from "next/link";
import { PenLine, BookOpen, Sparkles } from "lucide-react";
import { VocabularyHint, GrammarHint } from "@/types/practice";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export interface SentenceInsightItem {
  orderIndex: number;
  vocabularyHints?: VocabularyHint[];
  grammarHints?: GrammarHint[];
}

interface SentenceInsightSidebarProps {
  totalSentences: number;
  selectedSentence?: SentenceInsightItem;
  allVocabulariesCount: number;
  practiceHref: string;
  practiceActionLabel?: string;
  vocabSectionTitle?: string;
  vocabOverviewNote?: string;
}

export function SentenceInsightSidebar({
  totalSentences,
  selectedSentence,
  allVocabulariesCount,
  practiceHref,
  practiceActionLabel = "Luyện tập câu này ngay",
  vocabSectionTitle = "TỪ VỰNG & COLLOCATION TRỌNG TÂM",
  vocabOverviewNote = "Bấm vào câu bất kỳ để xem cấu trúc ngữ pháp và từ vựng trước khi bắt đầu luyện tập.",
}: SentenceInsightSidebarProps) {
  return (
    <div className="space-y-4 lg:sticky lg:top-20">
      {selectedSentence ? (
        <Card className="rounded-2xl border-border/70 shadow-xs overflow-hidden">
          <CardHeader className="bg-muted/30 border-b border-border/60 py-3.5 px-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
                  {selectedSentence.orderIndex}
                </span>
                <span className="text-sm font-bold text-foreground">
                  Phân tích câu hiện tại
                </span>
              </div>
              <Badge variant="outline" className="text-xs font-semibold px-2 py-0.5">
                Câu {selectedSentence.orderIndex}/{totalSentences}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="p-4 sm:p-5 space-y-4">
            {selectedSentence.vocabularyHints && selectedSentence.vocabularyHints.length > 0 ? (
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <BookOpen className="size-3.5 text-primary" />
                  <span>{vocabSectionTitle}</span>
                </span>
                <div className="space-y-2">
                  {selectedSentence.vocabularyHints.map((v, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-border/60 bg-card p-3 space-y-1 shadow-2xs hover:border-primary/40 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-primary">
                          {v.word}
                        </span>
                        {v.type && (
                          <Badge
                            variant="secondary"
                            className="text-xs text-muted-foreground font-medium px-1.5 py-0.5"
                          >
                            {v.type}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-foreground/85 leading-relaxed">
                        {v.meaning}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {selectedSentence.grammarHints && selectedSentence.grammarHints.length > 0 ? (
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-primary" />
                  <span>CẤU TRÚC NGỮ PHÁP ÁP DỤNG</span>
                </span>
                <div className="space-y-2">
                  {selectedSentence.grammarHints.map((g, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-border/60 bg-muted/20 p-3 space-y-1"
                    >
                      <div className="font-semibold text-xs text-foreground font-mono bg-background p-2 rounded-lg border border-border/40">
                        {g.pattern}
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed pt-0.5">
                        {g.usage}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="pt-2 border-t border-border/50">
              <Button
                render={<Link href={practiceHref} />}
                variant="default"
                size="default"
                className="w-full gap-2 rounded-xl font-semibold text-sm h-10 shadow-sm"
              >
                <PenLine className="size-4" />
                <span>{practiceActionLabel}</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <div className="rounded-xl border border-border/60 bg-muted/20 p-4 text-xs text-muted-foreground space-y-2">
        <div className="flex justify-between items-center font-medium text-foreground text-sm">
          <span>Kho từ vựng trong bài</span>
          <Badge variant="secondary" className="text-xs font-semibold px-2 py-0.5">
            {allVocabulariesCount} từ / cụm từ
          </Badge>
        </div>
        <p className="leading-relaxed text-xs">
          {vocabOverviewNote}
        </p>
      </div>
    </div>
  );
}
