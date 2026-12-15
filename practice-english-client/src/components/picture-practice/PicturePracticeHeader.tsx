"use client";

import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ReportContentButton } from "@/components/common/ReportContentButton";
import { SentenceProgressSelector } from "@/components/practice/SentenceProgressSelector";

interface PicturePracticeHeaderProps {
  title: string;
  topicName?: string | null;
  currentIndex: number;
  totalQuestions: number;
  completedCount: number;
  onSelectSentence: (index: number) => void;
}

export function PicturePracticeHeader({
  title,
  topicName,
  currentIndex,
  totalQuestions,
  completedCount,
  onSelectSentence,
}: PicturePracticeHeaderProps) {
  const percent =
    totalQuestions > 0
      ? Math.min(100, Math.max(0, Math.round((completedCount / totalQuestions) * 100)))
      : 0;

  return (
    <div className="space-y-3.5 border-b border-border/70 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3">
          <Button
            render={<Link href="/picture-practice" />}
            variant="ghost"
            size="sm"
            className="gap-2 text-muted-foreground hover:text-foreground -ml-2 rounded-xl text-sm"
          >
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Trở về danh sách</span>
          </Button>

          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-foreground line-clamp-1 max-w-xs sm:max-w-md">
              {title}
            </h2>

            {topicName && (
              <Badge
                variant="outline"
                className="text-xs font-semibold border-primary/25 bg-primary/5 text-primary hidden sm:inline-flex px-2 py-0.5"
              >
                {topicName}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 text-sm font-semibold">
          <ReportContentButton
            contextLabel={`Miêu tả tranh: ${title} • Câu ${currentIndex}/${totalQuestions}`}
            showLabel
            title="Báo lỗi câu miêu tả tranh"
          />
          <span className="text-muted-foreground">
            Câu <span className="text-foreground">{currentIndex}</span>/{totalQuestions}
          </span>
          <span className="inline-flex items-center gap-1 text-primary bg-primary/10 px-2.5 py-1 rounded-lg text-sm font-bold">
            <CheckCircle2 className="size-4" />
            {percent}%
          </span>
        </div>
      </div>

      <SentenceProgressSelector
        totalSentences={totalQuestions}
        currentIndex={currentIndex}
        completedCount={completedCount}
        onSelectSentence={onSelectSentence}
      />
    </div>
  );
}
