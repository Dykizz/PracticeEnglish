"use client";

import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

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
            className="gap-2 text-muted-foreground hover:text-foreground -ml-2 rounded-xl"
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
                className="text-xs font-semibold border-primary/25 bg-primary/5 text-primary hidden sm:inline-flex"
              >
                {topicName}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 text-sm font-semibold">
          <span className="text-muted-foreground">
            Câu <span className="text-foreground">{currentIndex}</span>/{totalQuestions}
          </span>
          <span className="inline-flex items-center gap-1 text-primary bg-primary/10 px-2.5 py-1 rounded-lg text-xs font-bold">
            <CheckCircle2 className="size-3.5" />
            {percent}%
          </span>
        </div>
      </div>

      <Progress value={percent} className="h-2 rounded-full" />
      <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-1 [scrollbar-width:none]">
        {Array.from({ length: totalQuestions }).map((_, i) => {
          const sIndex = i + 1;
          const isCurrent = sIndex === currentIndex;
          const isDone = sIndex <= completedCount;
          const isAllowed = sIndex <= completedCount + 1;

          return (
            <button
              key={sIndex}
              disabled={!isAllowed}
              onClick={() => isAllowed && onSelectSentence(sIndex)}
              title={
                !isAllowed
                  ? `Hoàn thành câu ${completedCount + 1} để mở khóa câu này`
                  : isDone
                  ? `Xem lại câu ${sIndex}`
                  : `Làm câu ${sIndex}`
              }
              className={`size-7 rounded-lg text-xs font-bold shrink-0 transition-all ${
                isCurrent
                  ? "bg-primary text-primary-foreground shadow-xs ring-2 ring-primary/30 cursor-pointer"
                  : isDone
                  ? "bg-primary/15 text-primary hover:bg-primary/25 cursor-pointer"
                  : isAllowed
                  ? "bg-muted text-foreground hover:bg-muted/80 cursor-pointer border border-border/60"
                  : "bg-muted/30 text-muted-foreground/40 cursor-not-allowed border border-dashed border-border/40"
              }`}
            >
              {sIndex}
            </button>
          );
        })}
      </div>
    </div>
  );
}
