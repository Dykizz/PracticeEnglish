"use client";

import { useState } from "react";
import { Lightbulb, ChevronDown, ChevronUp } from "lucide-react";
import { VocabularyHint, GrammarHint } from "@/types/practice";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface PracticeHintsSidebarProps {
  vocabularyHints?: VocabularyHint[];
  grammarHints?: GrammarHint[];
}

export function PracticeHintsSidebar({
  vocabularyHints = [],
  grammarHints = [],
}: PracticeHintsSidebarProps) {
  // Mặc định thu gọn để khuyến khích người học tự suy nghĩ trước khi xem gợi ý
  const [showHints, setShowHints] = useState(false);

  const hasHints = vocabularyHints.length > 0 || grammarHints.length > 0;
  const totalHintsCount = vocabularyHints.length + grammarHints.length;

  if (!hasHints) {
    return (
      <div className="rounded-2xl border border-dashed border-border/70 p-4 text-center text-xs text-muted-foreground bg-muted/10">
        Câu này không có gợi ý từ vựng đặc biệt. Hãy tự tin dịch theo cách của bạn!
      </div>
    );
  }

  return (
    <Card className="rounded-2xl border-border/70 shadow-xs overflow-hidden pt-0 transition-all">
      <CardHeader
        onClick={() => setShowHints((prev) => !prev)}
        className="bg-muted/30 border-b border-border/60 py-3 px-4 sm:px-5 flex flex-row items-center justify-between cursor-pointer hover:bg-muted/50 transition-colors select-none"
      >
        <div className="flex items-center gap-2">
          <Lightbulb className="size-4 text-amber-500" />
          <span className="text-sm font-bold text-foreground">
            Gợi ý hỗ trợ dịch
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="text-[11px] font-medium text-muted-foreground border-border/70"
          >
            {totalHintsCount} gợi ý
          </Badge>
          {showHints ? (
            <ChevronUp className="size-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="size-4 text-muted-foreground" />
          )}
        </div>
      </CardHeader>

      {showHints && (
        <CardContent className="p-4 sm:p-5 space-y-4 animate-in fade-in-50 duration-200">
          {vocabularyHints.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Từ vựng trọng tâm
              </span>
              <div className="space-y-2">
                {vocabularyHints.map((v, i) => (
                  <div
                    key={i}
                    className="group rounded-xl border border-border/60 bg-card p-3 space-y-1 shadow-2xs hover:border-primary/40 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-primary">
                        {v.word}
                      </span>
                      {v.type && (
                        <Badge
                          variant="secondary"
                          className="text-xs font-medium px-1.5 py-0.2"
                        >
                          {v.type}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed">
                      {v.meaning}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {grammarHints.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-border/40">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Cấu trúc câu mẫu
              </span>
              <div className="space-y-2">
                {grammarHints.map((g, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-border/60 bg-muted/20 p-3 space-y-1 text-xs sm:text-sm"
                  >
                    <div className="font-semibold text-foreground font-mono bg-background p-2 rounded-lg border border-border/40 text-xs sm:text-sm">
                      {g.pattern}
                    </div>
                    <p className="text-muted-foreground pt-0.5 leading-relaxed">
                      {g.usage}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}
