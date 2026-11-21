"use client";

import { useState } from "react";
import {
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Copy,
  Check,
} from "lucide-react";
import { SentenceEvaluationResult } from "@/types/practice";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { AnnotatedSentenceViewer } from "@/components/practice/AnnotatedSentenceViewer";

interface EvaluationResultCardProps {
  result: SentenceEvaluationResult;
  onRetry: () => void;
  onNext: () => void;
  isLastSentence?: boolean;
}

export function EvaluationResultCard({
  result,
  onRetry,
  onNext,
  isLastSentence = false,
}: EvaluationResultCardProps) {
  const [copiedSuggested, setCopiedSuggested] = useState(false);

  const handleCopySuggested = () => {
    navigator.clipboard.writeText(result.suggestedAnswer);
    setCopiedSuggested(true);
    setTimeout(() => setCopiedSuggested(false), 2000);
  };

  const isPerfect = result.score === 100;
  const isGood = result.isAcceptable || result.score >= 80;

  return (
    <Card className="rounded-2xl border-border/80 pt-0 shadow-md overflow-hidden animate-in fade-in-50 duration-300">
      <CardHeader
        className={cn(
          "py-3 px-4 sm:py-4 sm:px-5 border-b",
          isPerfect
            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400"
            : isGood
              ? "bg-primary/10 border-primary/20 text-primary"
              : "bg-amber-500/10 border-amber-500/20 text-amber-700 dark:text-amber-400",
        )}
      >
        <div className="flex items-start sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            {isPerfect ? (
              <CheckCircle2 className="size-5 sm:size-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : isGood ? (
              <Sparkles className="size-5 sm:size-6 shrink-0 text-primary" />
            ) : (
              <AlertCircle className="size-5 sm:size-6 shrink-0 text-amber-600 dark:text-amber-400" />
            )}
            <div className="min-w-0">
              <h3 className="text-sm sm:text-lg font-bold truncate">
                {isPerfect
                  ? "Chính xác tuyệt đối!"
                  : isGood
                    ? "Rất tốt! Diễn đạt tự nhiên"
                    : "Cần cải thiện thêm một chút"}
              </h3>
              {result.feedback.overview && (
                <p className="text-xs sm:text-sm opacity-90 line-clamp-2">
                  {result.feedback.overview}
                </p>
              )}
            </div>
          </div>

          <Badge
            variant="secondary"
            className="text-xs sm:text-sm font-bold px-2.5 sm:px-3 py-1 rounded-lg shrink-0"
          >
            {result.score}/100
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-3.5 sm:p-5 space-y-3 sm:space-y-4">
        <div className="space-y-2">
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-muted-foreground">
            Bản dịch của bạn:
          </span>
          <AnnotatedSentenceViewer
            text={result.userTranslation}
            issues={result.feedback.issues}
            showOnlySelectedIssue={true}
          />
        </div>

        <div className="rounded-xl border border-primary/20 bg-primary/5 p-3.5 sm:p-4 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
              <Sparkles className="size-3.5" />
              Đáp án chuẩn:
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopySuggested}
              className="size-7 p-0 rounded-lg text-muted-foreground hover:text-foreground hover:bg-primary/10 cursor-pointer"
              title="Sao chép đáp án chuẩn"
            >
              {copiedSuggested ? (
                <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="size-3.5" />
              )}
            </Button>
          </div>

          <p className="text-sm sm:text-base font-semibold text-foreground leading-relaxed">
            {result.suggestedAnswer}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2.5 sm:gap-3 pt-3 border-t border-border/60">
          <Button
            onClick={onRetry}
            variant="outline"
            size="default"
            className="w-full sm:w-auto gap-1.5 sm:gap-2 rounded-xl text-xs sm:text-sm font-semibold h-9 sm:h-10 px-3 sm:px-4 cursor-pointer"
          >
            <RotateCcw className="size-3.5 sm:size-4 shrink-0" />
            <span>Luyện lại</span>
          </Button>

          <Button
            onClick={onNext}
            variant="default"
            size="default"
            className="w-full sm:w-auto gap-1.5 sm:gap-2 rounded-xl text-xs sm:text-sm font-semibold h-9 sm:h-10 px-3 sm:px-6 shadow-sm cursor-pointer"
          >
            <span className="truncate">
              {isLastSentence ? "Xem tổng kết" : "Câu tiếp theo"}
            </span>
            <ArrowRight className="size-3.5 sm:size-4 shrink-0" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
