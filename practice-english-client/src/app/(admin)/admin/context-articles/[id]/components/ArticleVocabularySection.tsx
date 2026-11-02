"use client";

import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LevelBadge } from "@/components/common/LevelBadge";
import { VocabularyItem } from "@/types/vocabulary";
import { cn } from "@/lib/utils";

interface ArticleVocabularySectionProps {
  vocabularyList?: VocabularyItem[];
  playingWordId: string | null;
  onPlayWord: (id: string, word: string) => void;
}

export function ArticleVocabularySection({
  vocabularyList,
  playingWordId,
  onPlayWord,
}: ArticleVocabularySectionProps) {
  if (!vocabularyList || vocabularyList.length === 0) {
    return (
      <Card className="rounded-3xl border border-border/80 p-8 text-center text-sm text-muted-foreground">
        Bài đọc này chưa gán từ vựng mục tiêu nào.
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {vocabularyList.map((item, idx) => {
        const isPlaying = playingWordId === item.id;

        return (
          <Card
            key={item.id || idx}
            className="rounded-3xl border border-border/80 bg-card p-5 shadow-xs space-y-3 text-left"
          >
            <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-border/60">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-heading font-bold text-lg text-foreground">
                    {item.word}
                  </span>
                  <LevelBadge level={item.cefrLevel} size="sm" />
                  <span className="text-sm text-muted-foreground italic">
                    ({item.partOfSpeech})
                  </span>
                </div>
                {item.phonetic && (
                  <div className="text-sm text-muted-foreground font-mono mt-0.5">
                    {item.phonetic}
                  </div>
                )}
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onPlayWord(item.id, item.word)}
                className={cn(
                  "size-8 rounded-xl shrink-0 cursor-pointer",
                  isPlaying
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-primary hover:bg-primary/10"
                )}
                title="Phát âm từ"
              >
                <Volume2 className={cn("size-4", isPlaying && "animate-pulse")} />
              </Button>
            </div>

            <div className="space-y-1">
              <div className="text-base font-bold text-primary">
                {item.vietnameseMeaning}
              </div>
              {item.englishDefinition && (
                <div className="text-sm text-muted-foreground leading-relaxed">
                  {item.englishDefinition}
                </div>
              )}
            </div>

            {item.example && (
              <div className="p-3.5 rounded-2xl bg-muted/30 border-l-2 border-primary/60 text-sm space-y-1.5">
                <div className="italic text-foreground font-medium">
                  &ldquo;{item.example}&rdquo;
                </div>
                {item.exampleVi && (
                  <div className="text-muted-foreground text-xs leading-relaxed">
                    {item.exampleVi}
                  </div>
                )}
              </div>
            )}

            {item.collocations && item.collocations.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {item.collocations.map((coll, cIdx) => (
                  <span
                    key={cIdx}
                    className="px-2.5 py-1 rounded-lg bg-muted text-xs font-medium text-foreground"
                  >
                    {coll}
                  </span>
                ))}
              </div>
            )}

            {item.mnemonic && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs sm:text-sm">
                <span className="font-bold text-xs sm:text-sm text-amber-700 dark:text-amber-300 mr-1.5">
                  Mẹo nhớ:
                </span>
                <span className="text-xs sm:text-sm text-amber-900 dark:text-amber-200 leading-relaxed">
                  {item.mnemonic}
                </span>
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
