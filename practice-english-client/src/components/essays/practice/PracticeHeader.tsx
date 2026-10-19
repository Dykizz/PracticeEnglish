"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ChevronDown, ChevronUp, HelpCircle, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SentenceProgressSelector } from "@/components/practice/SentenceProgressSelector";

interface PracticeHeaderProps {
  essayId: string;
  essayTitle: string;
  englishPrompt: string;
  vietnamesePrompt: string;
  currentIndex: number;
  totalSentences: number;
  completedCount: number;
  onSelectSentence: (index: number) => void;
  isFullMode?: boolean;
}

export function PracticeHeader({
  essayId,
  essayTitle,
  englishPrompt,
  vietnamesePrompt,
  currentIndex,
  totalSentences,
  completedCount,
  onSelectSentence,
  isFullMode = false,
}: PracticeHeaderProps) {
  const [showPrompt, setShowPrompt] = useState(false);

  const percent =
    totalSentences > 0
      ? Math.min(100, Math.max(0, Math.round((completedCount / totalSentences) * 100)))
      : 0;

  return (
    <div className="space-y-3.5 border-b border-border/70 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3">
          <Button
            render={<Link href={`/essays/${essayId}`} />}
            variant="ghost"
            size="sm"
            className="gap-2 text-muted-foreground hover:text-foreground -ml-2 rounded-xl"
          >
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Trở về bài luận</span>
          </Button>

          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-foreground line-clamp-1 max-w-xs sm:max-w-md">
              {essayTitle}
            </h2>

            {!isFullMode && (
              <button
                onClick={() => setShowPrompt(!showPrompt)}
                className="inline-flex items-center gap-1.5 text-sm px-2.5 py-1 rounded-lg bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer border border-border/50"
                title="Xem đề bài câu hỏi của bài luận"
              >
                <HelpCircle className="size-4 text-primary" />
                <span className="hidden md:inline font-medium">Đề bài</span>
                {showPrompt ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
              </button>
            )}
          </div>
        </div>

        {!isFullMode && (
          <div className="flex items-center gap-3 text-sm font-semibold">
            <span className="text-muted-foreground">
              Câu <span className="text-foreground">{currentIndex}</span>/{totalSentences}
            </span>
            <span className="inline-flex items-center gap-1 text-primary bg-primary/10 px-2.5 py-1 rounded-lg text-sm font-bold">
              <CheckCircle2 className="size-4" />
              {percent}%
            </span>
          </div>
        )}
      </div>

      {showPrompt && !isFullMode && (
        <div className="rounded-2xl bg-muted/30 border border-border/60 p-4 sm:p-5 space-y-2.5 animate-in fade-in-50 duration-200 shadow-2xs">
          <div className="flex items-center justify-between border-b border-border/40 pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
              <ClipboardList className="size-4" />
              Đề bài bài luận mẫu
            </span>
            <button
              onClick={() => setShowPrompt(false)}
              className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Thu gọn
            </button>
          </div>

          <div className="space-y-2 text-sm leading-relaxed">
            <div className="flex items-start gap-2">
              <Badge variant="outline" className="text-xs font-bold uppercase shrink-0 mt-0.5">
                EN
              </Badge>
              <p className="font-medium text-foreground">{englishPrompt}</p>
            </div>
            <div className="flex items-start gap-2 pt-1 border-t border-border/30">
              <Badge variant="outline" className="text-xs font-bold uppercase shrink-0 mt-0.5">
                VI
              </Badge>
              <p className="text-muted-foreground">{vietnamesePrompt}</p>
            </div>
          </div>
        </div>
      )}

      {!isFullMode && (
        <SentenceProgressSelector
          totalSentences={totalSentences}
          currentIndex={currentIndex}
          completedCount={completedCount}
          onSelectSentence={onSelectSentence}
        />
      )}
    </div>
  );
}
