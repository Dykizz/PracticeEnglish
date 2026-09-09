"use client";

import Link from "next/link";
import { PenLine, BookOpen, Sparkles } from "lucide-react";
import { EmailPracticeSentenceDto } from "@/types/email-practice";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface EmailInsightSidebarProps {
  emailId: string;
  totalSentences: number;
  selectedSentence?: EmailPracticeSentenceDto;
  allVocabulariesCount: number;
}

export function EmailInsightSidebar({
  emailId,
  totalSentences,
  selectedSentence,
  allVocabulariesCount,
}: EmailInsightSidebarProps) {
  return (
    <div className="space-y-4 lg:sticky lg:top-20">
      {selectedSentence ? (
        <Card className="rounded-2xl border-border/70 shadow-xs overflow-hidden">
          <CardHeader className="bg-muted/30 border-b border-border/60 pb-3.5 px-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                  {selectedSentence.orderIndex}
                </span>
                <span className="text-base font-bold text-foreground">
                  Phân tích câu hiện tại
                </span>
              </div>
              <Badge
                variant="outline"
                className="text-xs font-semibold px-2 py-0.5"
              >
                Câu {selectedSentence.orderIndex}/{totalSentences}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="p-5 space-y-5">
            {/* Gợi ý từ vựng & Collocation thương mại */}
            {selectedSentence.vocabularyHints &&
            selectedSentence.vocabularyHints.length > 0 ? (
              <div className="space-y-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <BookOpen className="size-3.5 text-primary" />
                  <span>TỪ VỰNG & COLLOCATION CÔNG SỞ</span>
                </span>
                <div className="space-y-2.5">
                  {selectedSentence.vocabularyHints.map((v, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-border/60 bg-card p-3.5 space-y-1 shadow-2xs hover:border-primary/40 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-base text-primary">
                          {v.word}
                        </span>
                        {v.type && (
                          <Badge
                            variant="secondary"
                            className="text-xs text-muted-foreground font-medium px-2 py-0.5"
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

            {/* Gợi ý cấu trúc ngữ pháp */}
            {selectedSentence.grammarHints &&
            selectedSentence.grammarHints.length > 0 ? (
              <div className="space-y-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-primary" />
                  <span>CẤU TRÚC NGỮ PHÁP ÁP DỤNG</span>
                </span>
                <div className="space-y-2.5">
                  {selectedSentence.grammarHints.map((g, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-border/60 bg-muted/20 p-3.5 space-y-1.5"
                    >
                      <div className="font-semibold text-sm sm:text-base text-foreground font-mono bg-background p-2.5 rounded-lg border border-border/40">
                        {g.pattern}
                      </div>
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed pt-1">
                        {g.usage}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Nút chuyển tới luyện viết câu này */}
            <div className="pt-2 border-t border-border/50">
              <Button
                render={
                  <Link
                    href={`/emails/${emailId}/practice?sentence=${selectedSentence.orderIndex}`}
                  />
                }
                variant="default"
                size="default"
                className="w-full gap-2 rounded-xl font-semibold text-sm h-10 shadow-sm"
              >
                <PenLine className="size-4" />
                <span>Luyện viết câu này ngay</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <div className="rounded-xl border border-border/60 bg-muted/20 p-4 text-xs sm:text-sm text-muted-foreground space-y-2">
        <div className="flex justify-between items-center font-medium text-foreground">
          <span>Kho từ vựng trong bài</span>
          <Badge
            variant="secondary"
            className="text-xs font-semibold px-2 py-0.5"
          >
            {allVocabulariesCount} từ / cụm từ
          </Badge>
        </div>
        <p className="leading-relaxed">
          Bấm vào câu bất kỳ để xem cấu trúc ngữ pháp và từ vựng thương mại
          chuẩn mực trước khi bắt đầu luyện viết.
        </p>
      </div>
    </div>
  );
}
